"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { GoalWithArea, HabitWithLogs } from "@/types";

export async function getCalendarData() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Unauthorized");

  const [goals, habits] = await Promise.all([
    prisma.goal.findMany({
      where: {
        userId,
        dueDate: { not: null },
      },
      include: {
        lifeArea: { select: { id: true, name: true, icon: true } },
      },
      orderBy: { dueDate: "asc" },
    }),
    prisma.habit.findMany({
      where: {
        userId,
        active: true,
      },
      include: {
        logs: {
          orderBy: { date: "asc" },
        },
        lifeArea: { select: { id: true, name: true } },
        skill: { select: { id: true, name: true } },
      },
      orderBy: { order: "asc" },
    }),
  ]);

  return {
    goals: goals as GoalWithArea[],
    habits: habits as HabitWithLogs[],
  };
}
