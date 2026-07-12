"use client";

import { useEffect } from "react";
import { useXPStore } from "@/store/useXPStore";
import { Zap, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

function XPToastItem({
  id,
  targetName,
  xpGained,
  leveledUp,
  newLevel,
}: {
  id: string;
  targetName: string;
  xpGained: number;
  leveledUp: boolean;
  newLevel?: number;
}) {
  const removeXPEvent = useXPStore((s) => s.removeXPEvent);

  useEffect(() => {
    const timer = setTimeout(() => removeXPEvent(id), 3500);
    return () => clearTimeout(timer);
  }, [id, removeXPEvent]);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl animate-slide-in-right",
        leveledUp
          ? "bg-gradient-to-r from-brand-600/90 to-purple-800/90 border-brand-500/50"
          : "bg-dark-200/95 border-surface-border"
      )}
      style={{ backdropFilter: "blur(12px)" }}
    >
      {leveledUp ? (
        <TrendingUp className="w-5 h-5 text-yellow-300 flex-shrink-0" />
      ) : (
        <Zap className="w-5 h-5 text-brand-400 flex-shrink-0" />
      )}
      <div>
        {leveledUp ? (
          <>
            <p className="text-sm font-bold text-white">Level Up! 🎉</p>
            <p className="text-xs text-white/80">
              {targetName} → Level {newLevel}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-white">
              +{xpGained} XP
            </p>
            <p className="text-xs text-[#a1a1a1]">{targetName}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function XPToastContainer() {
  const events = useXPStore((s) => s.events);

  if (events.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2 items-end">
      {events.map((event) => (
        <XPToastItem key={event.id} {...event} />
      ))}
    </div>
  );
}
