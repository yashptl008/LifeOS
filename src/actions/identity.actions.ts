"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  identityCardSchema,
  updateIdentityCardSchema,
} from "@/lib/validations/identity.schema";
import { revalidatePath } from "next/cache";
import type { ActionResult, IdentityCardData, IdentityCard } from "@/types";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getIdentityCards(): Promise<IdentityCardData[]> {
  const userId = await requireAuth();
  return prisma.identityCard.findMany({
    where: { userId },
    orderBy: { order: "asc" },
  });
}

export async function createIdentityCard(
  input: unknown
): Promise<ActionResult<IdentityCard>> {
  try {
    const userId = await requireAuth();
    const data = identityCardSchema.parse(input);
    const card = await prisma.identityCard.create({
      data: { ...data, userId },
    });
    revalidatePath("/dashboard/identity");
    return { success: true, data: card as IdentityCard };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create identity card";
    return { success: false, error: msg };
  }
}

export async function updateIdentityCard(
  input: unknown
): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    const data = updateIdentityCardSchema.parse(input);
    const { id, ...rest } = data;
    await prisma.identityCard.update({ where: { id, userId }, data: rest });
    revalidatePath("/dashboard/identity");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update identity card";
    return { success: false, error: msg };
  }
}

export async function deleteIdentityCard(id: string): Promise<ActionResult<void>> {
  try {
    const userId = await requireAuth();
    await prisma.identityCard.delete({ where: { id, userId } });
    revalidatePath("/dashboard/identity");
    return { success: true, data: undefined };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete identity card";
    return { success: false, error: msg };
  }
}
