"use client";

import { Sparkles, Heart } from "lucide-react";

export default function BillingClient() {
  return (
    <div className="bg-surface border border-surface-border rounded-2xl p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/30">
          <Sparkles className="w-6 h-6 text-white animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white font-display">LifeOS Personal Edition</h2>
          <p className="text-brand-400 text-sm font-medium">Free & Unlimited Access</p>
        </div>
      </div>

      <div className="border-t border-surface-border pt-6 space-y-4">
        <p className="text-[#a1a1a1] text-sm leading-relaxed">
          This instance of LifeOS is configured for <strong>Personal Use</strong>. All limits, billing, 
          and paywalls have been removed. You have complete, unrestricted access to track your habits, 
          define your future identity, and log your achievements.
        </p>

        <div className="bg-dark-200 border border-surface-border rounded-xl p-4 flex gap-3 items-center">
          <Heart className="w-5 h-5 text-brand-400 flex-shrink-0" />
          <span className="text-sm text-white font-medium">
            No active subscription required. Enjoy your journey to self-improvement!
          </span>
        </div>
      </div>
    </div>
  );
}
