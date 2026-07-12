import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { DEFAULT_LIFE_AREAS, DEFAULT_IDENTITY_CARD } from "@/lib/constants";
import { authConfig } from "./auth.config";

async function createDefaultUserData(userId: string) {
  // Create default subscription
  await prisma.subscription.upsert({
    where: { userId },
    update: {},
    create: { userId, plan: "free", status: "active" },
  });

  // Create 6 default life areas
  const existingAreas = await prisma.lifeArea.count({ where: { userId } });
  if (existingAreas === 0) {
    await prisma.lifeArea.createMany({
      data: DEFAULT_LIFE_AREAS.map((area) => ({ ...area, userId })),
    });
  }

  // Create sample identity card
  const existingCards = await prisma.identityCard.count({ where: { userId } });
  if (existingCards === 0) {
    await prisma.identityCard.create({
      data: { ...DEFAULT_IDENTITY_CARD, userId, qualities: [...DEFAULT_IDENTITY_CARD.qualities] },
    });
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user?.passwordHash) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );
        if (!isValid) return null;

        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      // For OAuth logins, create default data on first sign-in
      if (account?.provider !== "credentials" && user.id) {
        try {
          await createDefaultUserData(user.id);
        } catch (err) {
          console.error("Error creating default user data:", err);
        }
      }
      return true;
    },
  },
});

export { createDefaultUserData };
