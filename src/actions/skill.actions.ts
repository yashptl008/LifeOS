"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { skillSchema, updateSkillSchema } from "@/lib/validations/skill.schema";
import { FREE_TIER_LIMITS } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import type { ActionResult, SkillWithProgress, LifeAreaWithProgress, Skill } from "@/types";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getSkills(): Promise<SkillWithProgress[]> {
  const userId = await requireAuth();
  return prisma.skill.findMany({
    where: { userId },
    orderBy: { order: "asc" },
  });
}

export async function getLifeAreas(): Promise<LifeAreaWithProgress[]> {
  const userId = await requireAuth();
  return prisma.lifeArea.findMany({
    where: { userId },
    orderBy: { order: "asc" },
  });
}

export async function createSkill(
  input: unknown
): Promise<ActionResult<Skill>> {
  try {
    const userId = await requireAuth();



    const data = skillSchema.parse(input);
    const skill = await prisma.skill.create({ data: { ...data, userId } });
    revalidatePath("/dashboard/skills");
    return { success: true, data: skill as Skill };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create skill";
    return { success: false, error: msg };
  }
}

export async function updateSkill(input: unknown): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const data = updateSkillSchema.parse(input);
    const { id, ...rest } = data;
    await prisma.skill.update({ where: { id, userId }, data: rest });
    revalidatePath("/dashboard/skills");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update skill";
    return { success: false, error: msg };
  }
}

export async function deleteSkill(id: string): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    await prisma.skill.delete({ where: { id, userId } });
    revalidatePath("/dashboard/skills");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete skill";
    return { success: false, error: msg };
  }
}

export async function getXPHistory(
  targetType: "skill" | "lifeArea",
  targetId: string,
  limit = 20
) {
  const userId = await requireAuth();
  return prisma.xPLog.findMany({
    where: { userId, sourceId: targetId, source: "habit" },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getWeeklyXPTotal(): Promise<number> {
  const userId = await requireAuth();
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const logs = await prisma.xPLog.findMany({
    where: { userId, createdAt: { gte: weekAgo } },
    select: { amount: true },
  });
  return logs.reduce((sum, l) => sum + l.amount, 0);
}
