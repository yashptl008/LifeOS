import { prisma } from "@/lib/prisma";
import { XP_BASE, XP_MULTIPLIER } from "@/lib/constants";

interface AwardXPParams {
  userId: string;
  targetType: "skill" | "lifeArea";
  targetId: string;
  amount: number;
  source: "habit" | "goal" | "manual";
  sourceId: string;
  reason?: string;
}

interface AwardXPResult {
  leveledUp: boolean;
  newLevel: number;
  xpGained: number;
  targetName: string;
}

export async function awardXP({
  userId,
  targetType,
  targetId,
  amount,
  source,
  sourceId,
  reason,
}: AwardXPParams): Promise<AwardXPResult> {
  return await prisma.$transaction(async (tx) => {
    // Fetch the current record
    let currentXP: number;
    let currentLevel: number;
    let currentXpToNext: number;
    let targetName: string;

    if (targetType === "skill") {
      const skill = await tx.skill.findUniqueOrThrow({ where: { id: targetId } });
      currentXP = skill.xp;
      currentLevel = skill.level;
      currentXpToNext = skill.xpToNext;
      targetName = skill.name;
    } else {
      const lifeArea = await tx.lifeArea.findUniqueOrThrow({ where: { id: targetId } });
      currentXP = lifeArea.xp;
      currentLevel = lifeArea.level;
      currentXpToNext = lifeArea.xpToNext;
      targetName = lifeArea.name;
    }

    // Calculate new XP and level
    let newXP = currentXP + amount;
    let newLevel = currentLevel;
    let newXpToNext = currentXpToNext;
    let leveledUp = false;

    // Handle level-ups (RPG curve: 1.5x per level)
    while (newXP >= newXpToNext) {
      newXP -= newXpToNext;
      newLevel += 1;
      newXpToNext = Math.round(newXpToNext * XP_MULTIPLIER);
      leveledUp = true;
    }

    // Update the target record
    if (targetType === "skill") {
      await tx.skill.update({
        where: { id: targetId },
        data: { xp: newXP, level: newLevel, xpToNext: newXpToNext },
      });
    } else {
      await tx.lifeArea.update({
        where: { id: targetId },
        data: { xp: newXP, level: newLevel, xpToNext: newXpToNext },
      });
    }

    // Create XP audit log
    await tx.xPLog.create({
      data: {
        userId,
        source,
        sourceId,
        amount,
        reason: reason ?? `+${amount} XP from ${source}`,
      },
    });

    return {
      leveledUp,
      newLevel,
      xpGained: amount,
      targetName,
    };
  });
}

export function calculateXPToNext(level: number): number {
  let xpToNext = XP_BASE;
  for (let i = 1; i < level; i++) {
    xpToNext = Math.round(xpToNext * XP_MULTIPLIER);
  }
  return xpToNext;
}

export function calculateTotalXPForLevel(level: number): number {
  let total = 0;
  let xpToNext = XP_BASE;
  for (let i = 1; i < level; i++) {
    total += xpToNext;
    xpToNext = Math.round(xpToNext * XP_MULTIPLIER);
  }
  return total;
}
