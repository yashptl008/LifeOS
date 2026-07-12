"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { saveWeeklyReview } from "@/actions/review.actions";
import type { WeeklyReview } from "@/types";
import { format, parseISO } from "date-fns";

interface ReviewPageClientProps {
  currentReview: WeeklyReview | null;
  history: WeeklyReview[];
}

const MOOD_OPTIONS = [
  { value: 1, emoji: "😞", label: "Rough" },
  { value: 2, emoji: "😐", label: "Meh" },
  { value: 3, emoji: "🙂", label: "Okay" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 5, emoji: "🚀", label: "Amazing" },
];

function ReviewHistoryItem({ review }: { review: WeeklyReview }) {
  const [open, setOpen] = useState(false);
  const moodEmoji = MOOD_OPTIONS.find((m) => m.value === review.moodRating)?.emoji ?? "🙂";

  return (
    <div className="bg-surface border border-surface-border rounded-xl overflow-hidden">
      <button
        id={`btn-toggle-review-${review.id}`}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-dark-200/50 transition-colors text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{moodEmoji}</span>
          <div>
            <p className="text-white font-medium text-sm">
              Week of {review.weekStart ? format(new Date(review.weekStart), "MMM d, yyyy") : "—"}
            </p>
            {review.wins && (
              <p className="text-text-muted text-xs truncate max-w-xs">{review.wins}</p>
            )}
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-text-muted flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-surface-border pt-4">
          {review.wins && (
            <div>
              <p className="text-xs text-green-400 font-semibold uppercase tracking-wide mb-1">Wins</p>
              <p className="text-white text-sm leading-relaxed">{review.wins}</p>
            </div>
          )}
          {review.challenges && (
            <div>
              <p className="text-xs text-red-400 font-semibold uppercase tracking-wide mb-1">Challenges</p>
              <p className="text-white text-sm leading-relaxed">{review.challenges}</p>
            </div>
          )}
          {review.nextWeekFocus && (
            <div>
              <p className="text-xs text-brand-400 font-semibold uppercase tracking-wide mb-1">Next Week Focus</p>
              <p className="text-white text-sm leading-relaxed">{review.nextWeekFocus}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ReviewPageClient({ currentReview, history }: ReviewPageClientProps) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    wins: currentReview?.wins ?? "",
    challenges: currentReview?.challenges ?? "",
    nextWeekFocus: currentReview?.nextWeekFocus ?? "",
    moodRating: currentReview?.moodRating ?? 3,
  });

  const handleSave = () => {
    startTransition(async () => {
      try {
        await saveWeeklyReview({
          wins: form.wins,
          challenges: form.challenges,
          nextWeekFocus: form.nextWeekFocus,
          moodRating: form.moodRating,
        });
        toast.success("Review saved! ✅");
      } catch {
        toast.error("Failed to save review");
      }
    });
  };

  const pastReviews = history.filter((r) => r.id !== currentReview?.id);

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Current week form */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">This Week</h2>
          <button
            id="btn-save-review"
            onClick={handleSave}
            disabled={isPending}
            className="btn-brand flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isPending ? "Saving…" : "Save"}</span>
          </button>
        </div>

        {/* Mood */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-text-muted">How did this week feel?</p>
          <div className="flex gap-3">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.value}
                id={`btn-mood-${m.value}`}
                type="button"
                onClick={() => setForm({ ...form, moodRating: m.value })}
                title={m.label}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl border text-2xl transition-all duration-200",
                  form.moodRating === m.value
                    ? "border-brand-500 bg-brand-500/15 scale-110"
                    : "border-surface-border bg-dark-200 hover:border-brand-500/40 hover:scale-105"
                )}
              >
                <span>{m.emoji}</span>
                <span className="text-xs text-text-muted font-medium">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Wins */}
        <div className="space-y-1.5">
          <label htmlFor="review-wins" className="text-sm font-medium text-text-muted flex items-center gap-1.5">
            <span>🏆</span> Wins
          </label>
          <textarea
            id="review-wins"
            rows={3}
            placeholder="What went well this week? Celebrate your wins…"
            value={form.wins}
            onChange={(e) => setForm({ ...form, wins: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>

        {/* Challenges */}
        <div className="space-y-1.5">
          <label htmlFor="review-challenges" className="text-sm font-medium text-text-muted flex items-center gap-1.5">
            <span>⚡</span> Challenges
          </label>
          <textarea
            id="review-challenges"
            rows={3}
            placeholder="What was difficult? What obstacles did you face?"
            value={form.challenges}
            onChange={(e) => setForm({ ...form, challenges: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>

        {/* Next week focus */}
        <div className="space-y-1.5">
          <label htmlFor="review-focus" className="text-sm font-medium text-text-muted flex items-center gap-1.5">
            <span>🎯</span> Next Week Focus
          </label>
          <textarea
            id="review-focus"
            rows={3}
            placeholder="What will you focus on next week?"
            value={form.nextWeekFocus}
            onChange={(e) => setForm({ ...form, nextWeekFocus: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>
      </div>

      {/* History */}
      {pastReviews.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-white">Past Reviews</h2>
          <div className="space-y-3">
            {pastReviews.map((r) => (
              <ReviewHistoryItem key={r.id} review={r} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
