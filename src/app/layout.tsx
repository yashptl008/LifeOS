import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@next/third-parties/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "LifeOS — Your Personal Life Operating System",
    template: "%s | LifeOS",
  },
  description:
    "Build your future self with identity-based habits, XP-powered skill growth, and gamified goal tracking. Your personal life OS.",
  keywords: ["habit tracker", "goal setting", "gamification", "productivity", "life management"],
  openGraph: {
    title: "LifeOS — Your Personal Life Operating System",
    description: "Build your future self with identity-based habits and XP-powered skill growth.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={inter.className}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1e1e1e",
              border: "1px solid #2f2f2f",
              color: "#f5f5f5",
            },
          }}
        />
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID || ""} />
      </body>
    </html>
  );
}
