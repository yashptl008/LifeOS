"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getStartOfWeek } from "@/lib/utils";
import type { ActionResult, WeeklyReviewData } from "@/types";

const reviewSchema = z.object({
  wins: z.string().max(2000).optional().nullable(),
  challenges: z.string().max(2000).optional().nullable(),
  nextWeekFocus: z.string().max(2000).optional().nullable(),
  moodRating: z.coerce.number().min(1).max(5).optional().nullable(),
});

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getWeeklyReviews(): Promise<WeeklyReviewData[]> {
  const userId = await requireAuth();
  return prisma.weeklyReview.findMany({
    where: { userId },
    orderBy: { weekStart: "desc" },
  });
}

export async function getCurrentWeekReview(): Promise<WeeklyReviewData | null> {
  const userId = await requireAuth();
  const weekStart = getStartOfWeek();
  return prisma.weeklyReview.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
  });
}

export async function saveWeeklyReview(
  input: unknown
): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const data = reviewSchema.parse(input);
    const weekStart = getStartOfWeek();

    await prisma.weeklyReview.upsert({
      where: { userId_weekStart: { userId, weekStart } },
      create: { userId, weekStart, ...data },
      update: data,
    });

    revalidatePath("/dashboard/review");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save review";
    return { success: false, error: msg };
  }
}
