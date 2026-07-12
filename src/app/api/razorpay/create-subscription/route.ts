import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import razorpay from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { plan } = await req.json();
    const planId =
      plan === "pro_yearly"
        ? process.env.RAZORPAY_PLAN_YEARLY_ID
        : process.env.RAZORPAY_PLAN_MONTHLY_ID;

    if (!planId) {
      return NextResponse.json({ error: "Plan not configured" }, { status: 500 });
    }

    // Create Razorpay subscription
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      quantity: 1,
      total_count: plan === "pro_yearly" ? 12 : 12,
      notes: {
        userId: session.user.id,
        plan,
      },
    });

    // Store the subscription ID optimistically
    await prisma.subscription.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        plan: "free",
        status: "pending",
        razorpaySubscriptionId: subscription.id,
      },
      update: {
        razorpaySubscriptionId: subscription.id,
        status: "pending",
      },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay create-subscription error:", err);
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
