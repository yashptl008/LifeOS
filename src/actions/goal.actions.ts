"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { goalSchema, updateGoalSchema } from "@/lib/validations/goal.schema";
import { FREE_TIER_LIMITS } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import type { ActionResult, GoalWithArea } from "@/types";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getGoals(): Promise<GoalWithArea[]> {
  const userId = await requireAuth();
  const goals = await prisma.goal.findMany({
    where: { userId },
    include: {
      lifeArea: { select: { id: true, name: true, icon: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return goals as GoalWithArea[];
}

export async function createGoal(
  input: unknown
): Promise<ActionResult<GoalWithArea>> {
  try {
    const userId = await requireAuth();



    const data = goalSchema.parse(input);
    const goal = await prisma.goal.create({
      data: {
        ...data,
        userId,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      },
    });

    revalidatePath("/dashboard/goals");
    return { success: true, data: goal as GoalWithArea };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create goal";
    return { success: false, error: msg };
  }
}

export async function updateGoal(input: unknown): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const data = updateGoalSchema.parse(input);
    const { id, ...rest } = data;

    await prisma.goal.update({
      where: { id, userId },
      data: {
        ...rest,
        dueDate: rest.dueDate ? new Date(rest.dueDate) : undefined,
      },
    });

    revalidatePath("/dashboard/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update goal";
    return { success: false, error: msg };
  }
}

export async function deleteGoal(id: string): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    await prisma.goal.delete({ where: { id, userId } });
    revalidatePath("/dashboard/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete goal";
    return { success: false, error: msg };
  }
}

export async function updateGoalProgress(
  id: string,
  progress: number
): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const clampedProgress = Math.min(100, Math.max(0, progress));

    await prisma.goal.update({
      where: { id, userId },
      data: {
        progress: clampedProgress,
        status: clampedProgress >= 100 ? "COMPLETED" : "ACTIVE",
      },
    });

    revalidatePath("/dashboard/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update progress";
    return { success: false, error: msg };
  }
}
