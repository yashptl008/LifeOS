import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LifeOS — Build Your Personal Life Operating System",
  description:
    "Identity-based habits, XP-powered skill growth, and gamified goal tracking. Your personal life OS.",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
