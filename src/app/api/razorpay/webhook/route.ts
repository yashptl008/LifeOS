import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

function verifySignature(body: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");
  return expectedSignature === signature;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature") ?? "";

    // Verify webhook signature - SECURITY REQUIREMENT
    if (!verifySignature(body, signature)) {
      console.error("Invalid Razorpay webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);
    const { event: eventType, payload } = event;

    const subscriptionData = payload?.subscription?.entity;
    if (!subscriptionData) {
      return NextResponse.json({ received: true });
    }

    const razorpaySubscriptionId = subscriptionData.id;
    const notes = subscriptionData.notes ?? {};
    const userId = notes.userId;
    const planName = notes.plan ?? "pro_monthly";

    switch (eventType) {
      case "subscription.activated": {
        if (userId) {
          await prisma.subscription.upsert({
            where: { userId },
            create: {
              userId,
              plan: planName,
              status: "active",
              razorpaySubscriptionId,
            },
            update: {
              plan: planName,
              status: "active",
              razorpaySubscriptionId,
            },
          });
        }
        break;
      }
      case "subscription.charged": {
        const currentEnd = subscriptionData.current_end
          ? new Date(subscriptionData.current_end * 1000)
          : null;
        await prisma.subscription.updateMany({
          where: { razorpaySubscriptionId },
          data: { currentPeriodEnd: currentEnd },
        });
        break;
      }
      case "subscription.cancelled":
      case "subscription.completed": {
        await prisma.subscription.updateMany({
          where: { razorpaySubscriptionId },
          data: { status: "cancelled" },
        });
        break;
      }
      case "subscription.halted": {
        await prisma.subscription.updateMany({
          where: { razorpaySubscriptionId },
          data: { status: "past_due" },
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
