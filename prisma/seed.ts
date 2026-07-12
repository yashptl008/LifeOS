import { PrismaClient } from "@prisma/client";
import { DEFAULT_LIFE_AREAS, DEFAULT_IDENTITY_CARD } from "../src/lib/constants";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const passwordHash = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@lifeos.app" },
    update: {},
    create: {
      email: "demo@lifeos.app",
      name: "Demo User",
      passwordHash,
    },
  });

  console.log("✅ Demo user created:", user.email);

  // Subscription
  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id, plan: "free", status: "active" },
  });

  // Life Areas
  for (const area of DEFAULT_LIFE_AREAS) {
    await prisma.lifeArea.upsert({
      where: { id: `${user.id}-${area.name}` },
      update: {},
      create: {
        id: `${user.id}-${area.name}`,
        userId: user.id,
        ...area,
        xp: Math.floor(Math.random() * 80),
        xpToNext: 100,
        level: Math.floor(Math.random() * 3) + 1,
      },
    });
  }
  console.log("✅ Life areas seeded");

  // Sample Skills
  const skills = [
    { name: "Deep Work", icon: "brain" },
    { name: "Storytelling", icon: "sparkles" },
    { name: "Fitness", icon: "dumbbell" },
  ];
  const createdSkills: string[] = [];
  for (const skill of skills) {
    const s = await prisma.skill.create({
      data: {
        userId: user.id,
        ...skill,
        xp: Math.floor(Math.random() * 90),
        xpToNext: 100,
        level: Math.floor(Math.random() * 5) + 1,
      },
    });
    createdSkills.push(s.id);
  }
  console.log("✅ Skills seeded");

  // Identity Card
  await prisma.identityCard.create({
    data: { ...DEFAULT_IDENTITY_CARD, userId: user.id, qualities: [...DEFAULT_IDENTITY_CARD.qualities] },
  });
  console.log("✅ Identity card seeded");

  // Sample Habits
  const habits = [
    { name: "Wake Up at 6:00 AM", icon: "sunrise", xpReward: 10, frequency: "daily" },
    { name: "30 min Deep Work", icon: "brain", xpReward: 15, frequency: "daily" },
    { name: "Exercise", icon: "dumbbell", xpReward: 20, frequency: "daily" },
    { name: "Read 20 Pages", icon: "book", xpReward: 10, frequency: "daily" },
    { name: "Meditate 10 min", icon: "heart", xpReward: 10, frequency: "daily" },
  ];

  for (const habit of habits) {
    await prisma.habit.create({
      data: { userId: user.id, ...habit },
    });
  }
  console.log("✅ Habits seeded");

  // Sample Goals
  const goals = [
    {
      title: "Launch My Side Project",
      description: "Build and launch a SaaS product to ₹10k MRR",
      type: "LONG_TERM" as const,
      difficulty: "HARD" as const,
      progress: 35,
    },
    {
      title: "Run a 5K",
      description: "Train and complete a 5K run under 30 minutes",
      type: "SHORT_TERM" as const,
      difficulty: "MEDIUM" as const,
      progress: 60,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Read 12 Books This Year",
      description: "One book per month to expand knowledge",
      type: "LONG_TERM" as const,
      difficulty: "EASY" as const,
      progress: 25,
    },
  ];

  for (const goal of goals) {
    await prisma.goal.create({ data: { userId: user.id, ...goal } });
  }
  console.log("✅ Goals seeded");

  console.log("\n🎉 Seed complete!");
  console.log("   Demo login: demo@lifeos.app / demo1234");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
