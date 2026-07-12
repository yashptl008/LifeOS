import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BillingClient from "@/components/settings/BillingClient";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage() {
  const session = await auth();

  let subscription = null;
  if (session?.user?.id) {
    subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });
  }

  const isPro =
    (subscription?.plan === "pro_monthly" || subscription?.plan === "pro_yearly") &&
    subscription?.status === "active";

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Billing & Subscription</h1>
        <p className="text-[#a1a1a1] text-sm mt-0.5">Manage your LifeOS plan</p>
      </div>
      <BillingClient />
    </div>
  );
}
