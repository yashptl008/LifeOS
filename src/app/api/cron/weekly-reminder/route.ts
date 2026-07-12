import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(req: NextRequest) {
  // Verify Vercel Cron authorization
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get all active users who haven't submitted a review this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);

    const usersWithReview = await prisma.weeklyReview.findMany({
      where: { weekStart },
      select: { userId: true },
    });

    const reviewedUserIds = new Set(usersWithReview.map((r) => r.userId));

    const users = await prisma.user.findMany({
      where: {
        email: { not: "" },
        id: { notIn: Array.from(reviewedUserIds) },
      },
      select: { id: true, email: true, name: true },
      take: 100,
    });

    let sent = 0;
    for (const user of users) {
      try {
        await resend.emails.send({
          from: "LifeOS <noreply@yourlifeos.app>",
          to: user.email,
          subject: "🌟 Time for your weekly review, " + (user.name?.split(" ")[0] ?? "Champion"),
          html: `
            <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f0f; color: #f5f5f5; padding: 40px; border-radius: 16px;">
              <h1 style="color: #e91e63; font-size: 24px; margin-bottom: 8px;">Weekly Review Time 📊</h1>
              <p style="color: #a1a1a1; font-size: 16px; margin-bottom: 24px;">
                Hey ${user.name?.split(" ")[0] ?? "Champion"}! It's time to reflect on your week and set your intentions for the next one.
              </p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/review"
                 style="display: inline-block; background: #e91e63; color: white; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 16px;">
                Start Weekly Review →
              </a>
              <p style="color: #666; font-size: 12px; margin-top: 32px;">
                You're receiving this because you're a LifeOS user. <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings" style="color: #e91e63;">Manage preferences</a>
              </p>
            </div>
          `,
        });
        sent++;
      } catch (emailErr) {
        console.error("Failed to send email to", user.email, emailErr);
      }
    }

    return NextResponse.json({ success: true, sent, total: users.length });
  } catch (err) {
    console.error("Cron error:", err);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
