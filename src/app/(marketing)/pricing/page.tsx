import Link from "next/link";
import { Zap, Check, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pricing | LifeOS" };

const freeFeatures = [
  "Up to 3 active goals",
  "Up to 5 habits",
  "Up to 3 skills",
  "Basic XP tracking",
  "Identity cards",
  "Weekly review (1 per week)",
];

const proFeatures = [
  "Unlimited goals",
  "Unlimited habits",
  "Unlimited skills & life areas",
  "Full XP history & analytics",
  "Advanced identity system",
  "Weekly review with history",
  "Data export (CSV/JSON)",
  "Priority support",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Nav */}
      <nav className="border-b border-[#1f1f1f] bg-[#0f0f0f]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-xl">LifeOS</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[#a1a1a1] hover:text-white text-sm">
              Sign In
            </Link>
            <Link href="/signup" className="btn-brand text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h1 className="font-display font-bold text-5xl mb-4">
            Simple, honest pricing
          </h1>
          <p className="text-[#a1a1a1] text-xl">
            Start free. Upgrade when you&apos;re ready to go all-in.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Free */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-8">
            <div className="mb-6">
              <h2 className="font-display font-bold text-2xl text-white mb-1">Free</h2>
              <p className="text-[#a1a1a1] text-sm">Perfect to get started</p>
            </div>
            <div className="mb-8">
              <span className="font-display font-bold text-5xl text-white">₹0</span>
              <span className="text-[#666] ml-2">forever</span>
            </div>
            <Link
              href="/signup"
              className="block w-full text-center py-3 rounded-xl border border-[#3f3f3f] text-white font-medium hover:bg-[#252525] transition-colors mb-8"
            >
              Start Free
            </Link>
            <ul className="space-y-3">
              {freeFeatures.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-[#d1d1d1]">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Pro */}
          <div className="bg-gradient-to-b from-[#1e1418] to-[#1a1a1a] border border-brand-500/40 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-brand text-white text-xs font-bold px-3 py-1.5 rounded-bl-xl rounded-tr-2xl">
              MOST POPULAR
            </div>
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-brand" />
            <div className="mb-6">
              <h2 className="font-display font-bold text-2xl text-white mb-1">Pro</h2>
              <p className="text-[#a1a1a1] text-sm">For serious life upgraders</p>
            </div>
            <div className="mb-2">
              <span className="font-display font-bold text-5xl text-white">₹249</span>
              <span className="text-[#666] ml-2">/month</span>
            </div>
            <p className="text-green-400 text-sm font-medium mb-8">
              or ₹1,999/year — save ₹989 🎉
            </p>
            <Link
              href="/signup"
              className="btn-brand block w-full text-center py-3 mb-8 flex items-center justify-center gap-2"
            >
              Start Pro — 7 Days Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <ul className="space-y-3">
              {proFeatures.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-[#d1d1d1]">
                  <Check className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-center text-[#666] text-sm mt-12">
          Payments powered by Razorpay · UPI, Cards, Netbanking · Secure & encrypted ·{" "}
          <Link href="/login" className="text-brand-400 hover:underline">
            Cancel anytime
          </Link>
        </p>
      </div>
    </div>
  );
}
