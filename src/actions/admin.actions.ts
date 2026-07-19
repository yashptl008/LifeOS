"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isUserAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";

async function verifyAdmin() {
  const session = await auth();
  if (!session?.user?.email || !isUserAdmin(session.user.email)) {
    throw new Error("Unauthorized: Admin access required");
  }
  return session;
}

export async function getAdminStats() {
  await verifyAdmin();

  const totalUsers = await prisma.user.count();
  
  const totalPro = await prisma.subscription.count({
    where: { plan: { not: "free" } },
  });

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const activeUsers = await prisma.user.count({
    where: {
      OR: [
        { updatedAt: { gte: sevenDaysAgo } },
        {
          xpLogs: {
            some: {
              createdAt: { gte: sevenDaysAgo },
            },
          },
        },
      ],
    },
  });

  const totalHabits = await prisma.habit.count();
  const totalGoals = await prisma.goal.count();
  
  const xpSum = await prisma.xPLog.aggregate({
    _sum: { amount: true },
  });

  return {
    totalUsers,
    totalPro,
    activeUsers,
    totalHabits,
    totalGoals,
    totalXP: xpSum._sum.amount || 0,
  };
}

export async function getAdminUsers() {
  await verifyAdmin();

  const users = await prisma.user.findMany({
    include: {
      subscription: true,
      _count: {
        select: {
          habits: true,
          goals: true,
          skills: true,
        },
      },
      xpLogs: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return users.map((user) => {
    const lastActiveLog = user.xpLogs[0]?.createdAt;
    const lastActive = lastActiveLog
      ? lastActiveLog.getTime() > user.updatedAt.getTime()
        ? lastActiveLog
        : user.updatedAt
      : user.updatedAt;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      createdAt: user.createdAt,
      plan: user.subscription?.plan || "free",
      habitsCount: user._count.habits,
      goalsCount: user._count.goals,
      skillsCount: user._count.skills,
      lastActive,
    };
  });
}

export async function getAdminRecentActivities() {
  await verifyAdmin();

  const logs = await prisma.xPLog.findMany({
    take: 30,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return logs.map((log) => ({
    id: log.id,
    userId: log.userId,
    userName: log.user.name || log.user.email,
    userEmail: log.user.email,
    source: log.source,
    amount: log.amount,
    reason: log.reason,
    createdAt: log.createdAt,
  }));
}

export async function getUserDetails(userId: string) {
  await verifyAdmin();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      habits: {
        include: {
          logs: {
            take: 7,
            orderBy: { date: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      goals: {
        orderBy: { createdAt: "desc" },
      },
      skills: {
        orderBy: { level: "desc" },
      },
      weeklyReviews: {
        orderBy: { weekStart: "desc" },
        take: 5,
      },
    },
  });

  if (!user) throw new Error("User not found");

  return user;
}

export async function toggleUserSubscription(userId: string, plan: string) {
  await verifyAdmin();

  await prisma.subscription.upsert({
    where: { userId },
    update: { plan, status: "active" },
    create: { userId, plan, status: "active" },
  });

  revalidatePath("/dashboard/admin");
  return { success: true };
}

export async function deleteUserByAdmin(userId: string) {
  await verifyAdmin();

  await prisma.user.delete({
    where: { id: userId },
  });

  revalidatePath("/dashboard/admin");
  return { success: true };
}
