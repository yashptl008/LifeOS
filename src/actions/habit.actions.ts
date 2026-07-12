"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { awardXP } from "@/lib/xp-engine";
import { habitSchema, updateHabitSchema } from "@/lib/validations/habit.schema";
import { FREE_TIER_LIMITS } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import type { ActionResult, HabitWithLogs, Habit } from "@/types";
import { getTodayDate } from "@/lib/utils";
import { differenceInCalendarDays, startOfDay } from "date-fns";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getHabits(): Promise<HabitWithLogs[]> {
  const userId = await requireAuth();
  const today = getTodayDate();

  const habits = await prisma.habit.findMany({
    where: { userId, active: true },
    include: {
      skill: { select: { id: true, name: true } },
      lifeArea: { select: { id: true, name: true } },
      logs: {
        where: {
          date: {
            gte: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6),
            lte: today,
          },
        },
      },
    },
    orderBy: { order: "asc" },
  });

  return habits as HabitWithLogs[];
}

export async function createHabit(
  input: unknown
): Promise<ActionResult<Habit>> {
  try {
    const userId = await requireAuth();



    const data = habitSchema.parse(input);
    const habit = await prisma.habit.create({
      data: { ...data, userId },
    });

    revalidatePath("/dashboard/habits");
    return { success: true, data: habit as Habit };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create habit";
    return { success: false, error: msg };
  }
}

export async function updateHabit(
  input: unknown
): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const data = updateHabitSchema.parse(input);
    const { id, ...rest } = data;

    await prisma.habit.update({
      where: { id, userId },
      data: rest,
    });

    revalidatePath("/dashboard/habits");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update habit";
    return { success: false, error: msg };
  }
}

export async function deleteHabit(id: string): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    await prisma.habit.delete({ where: { id, userId } });
    revalidatePath("/dashboard/habits");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete habit";
    return { success: false, error: msg };
  }
}

export async function toggleHabitCompletion(
  habitId: string,
  date: string
): Promise<ActionResult<{ xpResults: Array<{ targetName: string; xpGained: number; leveledUp: boolean; newLevel: number }>; habit: Habit }>> {
  try {
    const userId = await requireAuth();

    // Fetch the habit
    const habit = await prisma.habit.findUnique({
      where: { id: habitId, userId },
    });
    if (!habit) return { success: false, error: "Habit not found" };

    const logDate = new Date(date);

    // Upsert the log (toggle)
    const existing = await prisma.habitLog.findUnique({
      where: { habitId_date: { habitId, date: logDate } },
    });

    const newCompleted = !existing?.completed;

    await prisma.habitLog.upsert({
      where: { habitId_date: { habitId, date: logDate } },
      create: { habitId, date: logDate, completed: newCompleted },
      update: { completed: newCompleted },
    });

    // Update streak logic
    let nextStreak = habit.currentStreak;
    let longestStreak = habit.longestStreak;
    let lastCompletedAt = habit.lastCompletedAt;

    if (newCompleted) {
      const targetDate = startOfDay(new Date(date));
      if (habit.lastCompletedAt) {
        const lastCompleted = startOfDay(new Date(habit.lastCompletedAt));
        const diff = differenceInCalendarDays(targetDate, lastCompleted);

        if (diff === 1) {
          nextStreak += 1;
        } else if (diff === 0) {
          // Already completed today, no change
        } else {
          // Older than yesterday, or historical back-completion
          nextStreak = 1;
        }
      } else {
        nextStreak = 1;
      }
      longestStreak = Math.max(nextStreak, longestStreak);
      lastCompletedAt = new Date();
    } else {
      // Toggle off / Uncompleted
      const lastCompletedLog = await prisma.habitLog.findFirst({
        where: {
          habitId,
          completed: true,
          NOT: {
            date: logDate,
          },
        },
        orderBy: {
          date: "desc",
        },
      });

      if (lastCompletedLog) {
        lastCompletedAt = lastCompletedLog.date;
        nextStreak = Math.max(0, habit.currentStreak - 1);
      } else {
        lastCompletedAt = null;
        nextStreak = 0;
      }
    }

    const updatedHabit = await prisma.habit.update({
      where: { id: habitId },
      data: {
        currentStreak: nextStreak,
        longestStreak,
        lastCompletedAt,
      },
    });

    const xpResults: Array<{ targetName: string; xpGained: number; leveledUp: boolean; newLevel: number }> = [];

    // Award XP only when completing (not uncompleting)
    if (newCompleted) {
      if (habit.skillId) {
        const result = await awardXP({
          userId,
          targetType: "skill",
          targetId: habit.skillId,
          amount: habit.xpReward,
          source: "habit",
          sourceId: habitId,
          reason: `Completed: ${habit.name}`,
        });
        xpResults.push(result);
      }

      if (habit.lifeAreaId) {
        const result = await awardXP({
          userId,
          targetType: "lifeArea",
          targetId: habit.lifeAreaId,
          amount: Math.ceil(habit.xpReward / 2),
          source: "habit",
          sourceId: habitId,
          reason: `Completed: ${habit.name}`,
        });
        xpResults.push(result);
      }
    }

    revalidatePath("/dashboard/habits");
    revalidatePath("/dashboard/skills");
    revalidatePath("/dashboard");

    return { success: true, data: { xpResults, habit: updatedHabit } };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to toggle habit";
    return { success: false, error: msg };
  }
}
