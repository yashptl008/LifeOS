"use client";

import { useState, useTransition, useRef } from "react";
import { Plus, X, Loader2, Star, Heart, Flame, Trophy, Crown, Shield } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createIdentityCard, deleteIdentityCard, updateIdentityCard } from "@/actions/identity.actions";
import type { IdentityCard } from "@/types";

interface IdentityPageClientProps {
  initialCards: IdentityCard[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  star: Star,
  heart: Heart,
  flame: Flame,
  trophy: Trophy,
  crown: Crown,
  shield: Shield,
};

const ICON_OPTIONS = ["star", "heart", "flame", "trophy", "crown", "shield"] as const;
type IconOption = typeof ICON_OPTIONS[number];

function IdentityCardFlip({
  card,
  onDelete,
}: {
  card: IdentityCard;
  onDelete: (id: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const IconComp = ICON_MAP[card.icon ?? "star"] ?? Star;

  const handleDelete = () => {
    if (!confirm("Delete this identity card?")) return;
    startTransition(async () => {
      try {
        await deleteIdentityCard(card.id);
        onDelete(card.id);
        toast.success("Card deleted");
      } catch {
        toast.error("Failed to delete card");
      }
    });
  };

  const qualities: string[] = Array.isArray(card.qualities)
    ? (card.qualities as string[])
    : typeof card.qualities === "string"
    ? (card.qualities as string).split(",").map((q) => q.trim()).filter(Boolean)
    : [];

  return (
    <div className="flip-card h-64">
      <div className="flip-card-inner">
        {/* Front */}
        <div className="flip-card-front bg-surface border border-surface-border rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <IconComp className="w-6 h-6 text-white" />
          </div>
          <p className="text-white font-bold text-lg leading-snug">{card.statement}</p>
          {qualities.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 mt-1">
              {qualities.map((q) => (
                <span
                  key={q}
                  className="text-xs px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/25"
                >
                  {q}
                </span>
              ))}
            </div>
          )}
          <p className="text-text-muted text-xs mt-1">Hover to flip →</p>
        </div>

        {/* Back */}
        <div className="flip-card-back bg-dark-200 border border-surface-border rounded-2xl p-6 flex flex-col gap-3">
          {card.futureSelf && (
            <div>
              <p className="text-xs text-brand-400 font-semibold uppercase tracking-wide mb-1">Future Self</p>
              <p className="text-white text-sm leading-relaxed">{card.futureSelf}</p>
            </div>
          )}
          {card.leavingBehind && (
            <div>
              <p className="text-xs text-red-400 font-semibold uppercase tracking-wide mb-1">Leaving Behind</p>
              <p className="text-text-muted text-sm leading-relaxed">{card.leavingBehind}</p>
            </div>
          )}
          <div className="mt-auto flex justify-end">
            <button
              id={`btn-delete-identity-${card.id}`}
              onClick={handleDelete}
              disabled={isPending}
              className="p-2 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors text-xs flex items-center gap-1.5"
            >
              {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AddCardForm {
  statement: string;
  futureSelf: string;
  qualities: string;
  leavingBehind: string;
  icon: IconOption;
}

function AddIdentityForm({ onClose, onCreated }: { onClose: () => void; onCreated: (c: IdentityCard) => void }) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<AddCardForm>({
    statement: "",
    futureSelf: "",
    qualities: "",
    leavingBehind: "",
    icon: "star",
  });
  const qualityInputRef = useRef<HTMLInputElement>(null);
  const [qualityTags, setQualityTags] = useState<string[]>([]);
  const [qualityInput, setQualityInput] = useState("");

  const addQuality = (raw: string) => {
    const tags = raw.split(",").map((t) => t.trim()).filter(Boolean);
    setQualityTags((prev) => {
      const combined = [...prev, ...tags];
      return combined.filter((val, index, self) => self.indexOf(val) === index);
    });
    setQualityInput("");
  };

  const removeQuality = (q: string) => setQualityTags((prev) => prev.filter((t) => t !== q));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.statement.trim()) { toast.error("Statement is required"); return; }

    startTransition(async () => {
      try {
        const result = await createIdentityCard({
          statement: form.statement.trim(),
          futureSelf: form.futureSelf.trim() || undefined,
          qualities: qualityTags,
          leavingBehind: form.leavingBehind.trim() || undefined,
          icon: form.icon,
        });
        if (result.success) {
          onCreated(result.data);
          toast.success("Identity card created! ✨");
          onClose();
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to create identity card");
      }
    });
  };

  return (
    <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-white">New Identity Card</h2>
        <button id="btn-close-identity-form" onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-200 text-text-muted hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <form id="form-add-identity" onSubmit={handleSubmit} className="space-y-4">
        {/* Statement */}
        <div className="space-y-1.5">
          <label htmlFor="identity-statement" className="text-sm font-medium text-text-muted">I am… *</label>
          <textarea
            id="identity-statement"
            required
            rows={2}
            placeholder="I am a disciplined person who shows up every day"
            value={form.statement}
            onChange={(e) => setForm({ ...form, statement: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>

        {/* Future self */}
        <div className="space-y-1.5">
          <label htmlFor="identity-future" className="text-sm font-medium text-text-muted">Future Self</label>
          <textarea
            id="identity-future"
            rows={2}
            placeholder="In 1 year, I will…"
            value={form.futureSelf}
            onChange={(e) => setForm({ ...form, futureSelf: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>

        {/* Qualities */}
        <div className="space-y-1.5">
          <label htmlFor="identity-qualities" className="text-sm font-medium text-text-muted">Qualities</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {qualityTags.map((q) => (
              <span key={q} className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/25">
                {q}
                <button type="button" onClick={() => removeQuality(q)} className="hover:text-white transition-colors">×</button>
              </span>
            ))}
          </div>
          <input
            id="identity-qualities"
            ref={qualityInputRef}
            type="text"
            placeholder="Type a quality and press Enter or comma"
            value={qualityInput}
            onChange={(e) => setQualityInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                if (qualityInput.trim()) addQuality(qualityInput);
              }
            }}
            onBlur={() => { if (qualityInput.trim()) addQuality(qualityInput); }}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
          />
        </div>

        {/* Leaving behind */}
        <div className="space-y-1.5">
          <label htmlFor="identity-leaving" className="text-sm font-medium text-text-muted">Leaving Behind</label>
          <textarea
            id="identity-leaving"
            rows={2}
            placeholder="I am leaving behind…"
            value={form.leavingBehind}
            onChange={(e) => setForm({ ...form, leavingBehind: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
          />
        </div>

        {/* Icon */}
        <div className="space-y-1.5">
          <span className="text-sm font-medium text-text-muted">Icon</span>
          <div className="flex gap-2">
            {ICON_OPTIONS.map((ic) => {
              const Ic = ICON_MAP[ic];
              return (
                <button
                  key={ic}
                  type="button"
                  id={`btn-icon-${ic}`}
                  onClick={() => setForm({ ...form, icon: ic })}
                  className={cn(
                    "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                    form.icon === ic
                      ? "bg-brand-500 border-brand-500 text-white shadow-lg shadow-brand-500/30"
                      : "bg-dark-200 border-surface-border text-text-muted hover:border-brand-500/50 hover:text-white"
                  )}
                >
                  <Ic className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        <button
          id="btn-submit-identity"
          type="submit"
          disabled={isPending}
          className="btn-brand w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>{isPending ? "Creating…" : "Create Card"}</span>
        </button>
      </form>
    </div>
  );
}

export function IdentityPageClient({ initialCards }: IdentityPageClientProps) {
  const [cards, setCards] = useState<IdentityCard[]>(initialCards);
  const [showForm, setShowForm] = useState(false);

  const handleDelete = (id: string) => setCards((prev) => prev.filter((c) => c.id !== id));
  const handleCreated = (card: IdentityCard) => setCards((prev) => [card, ...prev]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex justify-end">
        <button
          id="btn-open-add-identity"
          onClick={() => setShowForm(true)}
          className="btn-brand flex items-center gap-2 px-4 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Identity</span>
        </button>
      </div>

      {/* Inline form */}
      {showForm && (
        <AddIdentityForm onClose={() => setShowForm(false)} onCreated={handleCreated} />
      )}

      {/* Cards grid */}
      {cards.length === 0 ? (
        <div className="bg-surface border border-dashed border-surface-border rounded-2xl p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center mx-auto">
            <Star className="w-7 h-7 text-brand-400" />
          </div>
          <p className="text-white font-semibold">No identity cards yet</p>
          <p className="text-text-muted text-sm">Define who you are becoming and create your first card.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => (
            <IdentityCardFlip key={card.id} card={card} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
