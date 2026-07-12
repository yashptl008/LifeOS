"use client";

import { useState } from "react";
import { toggleHabitCompletion } from "@/actions/habit.actions";
import { useXPStore } from "@/store/useXPStore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { HabitWithLogs } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";

interface HabitChecklistProps {
  habits: HabitWithLogs[];
  compact?: boolean;
}

interface FloatingXP {
  id: number;
  x: number;
  y: number;
  amount: number;
}

function StreakBadge({ streak }: { streak: number }) {
  let badgeClass = "bg-[#2a2a2a] text-[#888] border-[#3a3a3a]"; // gray for 0-2
  if (streak >= 7) {
    badgeClass = "bg-gradient-to-r from-red-500 to-amber-500 text-white border-transparent shadow-sm shadow-red-500/20"; // red/gold gradient for 7+
  } else if (streak >= 3) {
    badgeClass = "bg-orange-500/20 text-orange-400 border-orange-500/30"; // orange for 3-6
  }

  return (
    <motion.div
      key={streak}
      initial={{ scale: 0.8 }}
      animate={{ scale: [1, 1.25, 1] }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 select-none",
        badgeClass
      )}
    >
      <span>🔥</span>
      <span>{streak}</span>
    </motion.div>
  );
}

export default function HabitChecklist({ habits, compact = false }: HabitChecklistProps) {
  const addXPEvent = useXPStore((s) => s.addXPEvent);
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [floatingXPs, setFloatingXPs] = useState<FloatingXP[]>([]);

  const todayStr = new Date().toISOString().split("T")[0];

  function isCompletedToday(habit: HabitWithLogs): boolean {
    return habit.logs.some(
      (l) =>
        new Date(l.date).toISOString().split("T")[0] === todayStr && l.completed
    );
  }

  const handleConfetti = (rect: DOMRect) => {
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { x, y },
      colors: ["#e91e63", "#ab47bc", "#2196f3"], // brand accents
      disableForReducedMotion: true,
    });
  };

  const addFloatingXP = (rect: DOMRect, amount: number) => {
    const x = rect.left + rect.width / 2;
    const y = rect.top;
    const id = Date.now() + Math.random();
    setFloatingXPs((prev) => [...prev, { id, x, y, amount }]);
    setTimeout(() => {
      setFloatingXPs((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  async function handleToggle(habitId: string, e: React.MouseEvent<HTMLButtonElement>) {
    if (loadingIds.has(habitId)) return;
    setLoadingIds((prev) => new Set(prev).add(habitId));

    const habit = habits.find((h) => h.id === habitId);
    const wasCompleted = habit ? isCompletedToday(habit) : false;

    // Trigger instant animations when checking off
    if (!wasCompleted) {
      const checkboxElement = e.currentTarget.querySelector(".checkbox-indicator");
      const rect = checkboxElement
        ? checkboxElement.getBoundingClientRect()
        : e.currentTarget.getBoundingClientRect();
      handleConfetti(rect);
      addFloatingXP(rect, 10);
    }

    try {
      const result = await toggleHabitCompletion(habitId, todayStr);
      if (result.success) {
        result.data.xpResults.forEach((xp) => {
          addXPEvent({
            targetName: xp.targetName,
            xpGained: xp.xpGained,
            leveledUp: xp.leveledUp,
            newLevel: xp.newLevel,
          });
        });
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(habitId);
        return next;
      });
    }
  }

  return (
    <div className="space-y-2 relative">
      {/* Floating XP Portal Container */}
      <AnimatePresence>
        {floatingXPs.map((xp) => (
          <motion.div
            key={xp.id}
            initial={{ opacity: 1, y: xp.y - 12, x: xp.x - 24, scale: 0.8 }}
            animate={{ opacity: 0, y: xp.y - 70, scale: 1.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="fixed z-50 text-brand-300 font-extrabold text-sm pointer-events-none drop-shadow-[0_0_8px_rgba(233,30,99,0.6)]"
          >
            +{xp.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>

      {habits.map((habit) => {
        const completed = isCompletedToday(habit);
        const loading = loadingIds.has(habit.id);

        return (
          <button
            key={habit.id}
            onClick={(e) => handleToggle(habit.id, e)}
            disabled={loading}
            className={cn(
              "w-full flex items-center gap-3 rounded-xl transition-all duration-200 text-left group relative",
              compact ? "px-0 py-1.5" : "px-4 py-3 bg-dark-200 border border-surface-border hover:border-brand-500/30",
              completed && !compact && "opacity-70",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            <div
              className={cn(
                "checkbox-indicator flex-shrink-0 w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center relative overflow-hidden",
                completed
                  ? "border-brand-500 bg-brand-500/20"
                  : "border-[#3f3f3f] group-hover:border-brand-500/60"
              )}
            >
              <AnimatePresence>
                {completed && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 350, damping: 18 }}
                    className="absolute inset-0 bg-brand-500 flex items-center justify-center"
                  >
                    <svg
                      className="w-3 h-3 text-white"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <motion.path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.08, duration: 0.18 }}
                      />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span
              className={cn(
                "text-sm font-medium flex-1 transition-colors truncate",
                completed ? "line-through text-[#666]" : "text-white"
              )}
            >
              {habit.name}
            </span>
            
            {/* Streak Badge */}
            <StreakBadge streak={habit.currentStreak ?? 0} />

            {!compact && (
              <span className="text-xs text-brand-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                +{habit.xpReward} XP
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
