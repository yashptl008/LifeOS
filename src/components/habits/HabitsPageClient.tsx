"use client";

import { useState, useTransition, useEffect } from "react";
import { Plus, X, Loader2, CheckCircle2, Circle, Flame, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createHabit, toggleHabitCompletion, updateHabit, deleteHabit } from "@/actions/habit.actions";
import type { Habit, Skill, LifeArea } from "@/types";
import { format, subDays, isSameDay, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

interface HabitsPageClientProps {
  initialHabits: (Habit & { completedDates: string[] })[];
  skills: Skill[];
  lifeAreas: LifeArea[];
}

interface FloatingXP {
  id: number;
  x: number;
  y: number;
  amount: number;
}

const ICON_OPTIONS = ["🔥", "💪", "📚", "🧘", "🏃", "💡", "🎯", "🌱", "⚡", "🏋️"] as const;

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

function HeatmapCell({ completed, date }: { completed: boolean; date: Date }) {
  return (
    <div
      title={format(date, "MMM d, yyyy")}
      className={cn(
        "w-3 h-3 rounded-sm transition-all duration-200",
        completed ? "bg-green-500 shadow-sm shadow-green-500/25" : "bg-dark-300 border border-surface-border"
      )}
    />
  );
}

function HabitRow({
  habit,
  onToggle,
  onCheckSuccess,
  onEdit,
  onDelete,
}: {
  habit: Habit & { completedDates: string[] };
  onToggle: (id: string, updatedHabit: Habit) => void;
  onCheckSuccess: (rect: DOMRect) => void;
  onEdit: (habit: Habit & { completedDates: string[] }) => void;
  onDelete: (id: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const today = new Date();
  const isCompletedToday = (habit.completedDates ?? []).some((d: string) =>
    isSameDay(parseISO(d), today)
  );

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const wasCompleted = isCompletedToday;

    // Trigger instant animations when checking off
    if (!wasCompleted) {
      const checkboxElement = e.currentTarget.querySelector(".checkbox-indicator") || e.currentTarget;
      const rect = checkboxElement.getBoundingClientRect();
      onCheckSuccess(rect);
    }

    startTransition(async () => {
      try {
        const result = await toggleHabitCompletion(habit.id, today.toISOString().split("T")[0]);
        if (result.success) {
          onToggle(habit.id, result.data.habit);
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to update habit");
      }
    });
  };

  const handleDeleteConfirm = () => {
    startTransition(async () => {
      try {
        const result = await deleteHabit(habit.id);
        if (result.success) {
          onDelete(habit.id);
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to delete habit");
      }
    });
  };

  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));

  return (
    <div className={cn(
      "flex items-center gap-4 p-4 rounded-xl border transition-all duration-200",
      isCompletedToday
        ? "bg-brand-500/5 border-brand-500/20"
        : "bg-surface border-surface-border hover:border-brand-500/30"
    )}>
      {/* Checkbox button */}
      <button
        id={`btn-toggle-habit-${habit.id}`}
        onClick={handleToggle}
        disabled={isPending}
        className={cn(
          "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 relative overflow-hidden",
          isCompletedToday
            ? "border-brand-500 bg-brand-500/20 shadow-lg shadow-brand-500/20"
            : "border-[#3f3f3f] hover:border-brand-500/60"
        )}
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
        ) : (
          <div className="checkbox-indicator absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {isCompletedToday && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="absolute inset-0 bg-brand-500 flex items-center justify-center"
                >
                  <svg
                    className="w-3.5 h-3.5 text-white"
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
        )}
      </button>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg flex-shrink-0">{habit.icon}</span>
          <h3 className={cn(
            "font-semibold text-sm truncate",
            isCompletedToday ? "text-[#a1a1a1] line-through" : "text-white"
          )}>
            {habit.name}
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-300 font-medium">
            +{habit.xpReward} XP
          </span>
        </div>
        {/* 7-day heatmap */}
        <div className="flex gap-1 mt-2">
          {last7Days.map((day) => (
            <HeatmapCell
              key={day.toISOString()}
              date={day}
              completed={(habit.completedDates ?? []).some((d: string) => isSameDay(parseISO(d), day))}
            />
          ))}
        </div>
      </div>

      {/* Menus and Streak Badge */}
      <div className="flex items-center gap-2">
        <StreakBadge streak={habit.currentStreak ?? 0} />
        
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded-lg hover:bg-dark-200 text-text-muted hover:text-white transition-colors cursor-pointer">
                <MoreVertical className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(habit)}>
                Edit
              </DropdownMenuItem>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                  Delete
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Habit</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{habit.name}</strong>? This will permanently remove this habit, its streak, and all completion history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} disabled={isPending}>
                {isPending ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

interface HabitFormData {
  name: string;
  icon: string;
  xpReward: number;
  frequency: "daily" | "weekly";
  skillId: string;
  lifeAreaId: string;
}

function HabitModal({
  habit,
  skills,
  lifeAreas,
  onClose,
  onSaved,
}: {
  habit?: Habit & { completedDates: string[] };
  skills: Skill[];
  lifeAreas: LifeArea[];
  onClose: () => void;
  onSaved: (h: Habit & { completedDates: string[] }) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<HabitFormData>({
    name: habit?.name ?? "",
    icon: habit?.icon ?? "🔥",
    xpReward: habit?.xpReward ?? 10,
    frequency: (habit?.frequency as any) ?? "daily",
    skillId: habit?.skillId ?? "",
    lifeAreaId: habit?.lifeAreaId ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    startTransition(async () => {
      try {
        if (habit) {
          const result = await updateHabit({
            id: habit.id,
            name: form.name.trim(),
            icon: form.icon,
            xpReward: form.xpReward,
            frequency: form.frequency,
            skillId: form.skillId || undefined,
            lifeAreaId: form.lifeAreaId || undefined,
          });
          if (result.success) {
            onSaved({
              ...habit,
              name: form.name.trim(),
              icon: form.icon,
              xpReward: form.xpReward,
              frequency: form.frequency,
              skillId: form.skillId || null,
              lifeAreaId: form.lifeAreaId || null,
            });
            toast.success("Habit updated! 🔥");
            onClose();
          } else {
            toast.error(result.error);
          }
        } else {
          const result = await createHabit({
            name: form.name.trim(),
            icon: form.icon,
            xpReward: form.xpReward,
            frequency: form.frequency,
            skillId: form.skillId || undefined,
            lifeAreaId: form.lifeAreaId || undefined,
          });
          if (result.success) {
            onSaved({ ...result.data, completedDates: [] });
            toast.success("Habit created! 🔥");
            onClose();
          } else {
            toast.error(result.error);
          }
        }
      } catch {
        toast.error(habit ? "Failed to update habit" : "Failed to create habit");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface border border-surface-border rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">{habit ? "Edit Habit" : "Add Habit"}</h2>
          <button id="btn-close-habit-modal" onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-200 text-text-muted hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="form-add-habit" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="habit-name" className="text-sm font-medium text-text-muted">Name *</label>
            <input
              id="habit-name"
              type="text"
              required
              placeholder="e.g. Read for 20 minutes"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="habit-icon" className="text-sm font-medium text-text-muted">Icon</label>
              <select
                id="habit-icon"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="habit-xp" className="text-sm font-medium text-text-muted">XP Reward</label>
              <input
                id="habit-xp"
                type="number"
                min={5}
                max={50}
                value={form.xpReward}
                onChange={(e) => setForm({ ...form, xpReward: parseInt(e.target.value) || 10 })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="habit-skill" className="text-sm font-medium text-text-muted">Linked Skill</label>
              <select
                id="habit-skill"
                value={form.skillId}
                onChange={(e) => setForm({ ...form, skillId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              >
                <option value="">None</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="habit-area" className="text-sm font-medium text-text-muted">Life Area</label>
              <select
                id="habit-area"
                value={form.lifeAreaId}
                onChange={(e) => setForm({ ...form, lifeAreaId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              >
                <option value="">None</option>
                {lifeAreas.map((la) => (
                  <option key={la.id} value={la.id}>{la.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            id="btn-submit-habit"
            type="submit"
            disabled={isPending}
            className="btn-brand w-full py-2.5 flex items-center justify-center gap-2 mt-4"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>{isPending ? "Saving…" : habit ? "Save Changes" : "Create Habit"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function HabitsPageClient({ initialHabits, skills, lifeAreas }: HabitsPageClientProps) {
  const [habits, setHabits] = useState(initialHabits);
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<(Habit & { completedDates: string[] }) | null>(null);
  const [floatingXPs, setFloatingXPs] = useState<FloatingXP[]>([]);

  useEffect(() => {
    setHabits(initialHabits);
  }, [initialHabits]);

  const today = new Date();

  const completedToday = habits.filter((h) =>
    (h.completedDates ?? []).some((d: string) => isSameDay(parseISO(d), today))
  ).length;

  const completionPct = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  const handleToggle = (id: string, updatedHabit: Habit) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const alreadyDone = (h.completedDates ?? []).some((d: string) => isSameDay(parseISO(d), today));
        const updatedDates = alreadyDone
          ? (h.completedDates ?? []).filter((d: string) => !isSameDay(parseISO(d), today))
          : [...(h.completedDates ?? []), today.toISOString()];
        return {
          ...h,
          completedDates: updatedDates,
          currentStreak: updatedHabit.currentStreak,
          longestStreak: updatedHabit.longestStreak,
          lastCompletedAt: updatedHabit.lastCompletedAt,
        };
      })
    );
  };

  const handleCheckSuccess = (rect: DOMRect) => {
    // Confetti burst
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { x, y },
      colors: ["#e91e63", "#ab47bc", "#2196f3"],
      disableForReducedMotion: true,
    });

    // Floating XP text
    const id = Date.now() + Math.random();
    const fx = rect.left + rect.width / 2;
    const fy = rect.top;
    setFloatingXPs((prev) => [...prev, { id, x: fx, y: fy, amount: 10 }]);
    setTimeout(() => {
      setFloatingXPs((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  const handleSaved = (habit: Habit & { completedDates: string[] }) => {
    setHabits((prev) => {
      const exists = prev.some((h) => h.id === habit.id);
      if (exists) {
        return prev.map((h) => (h.id === habit.id ? habit : h));
      }
      return [habit, ...prev];
    });
  };

  const handleDelete = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    toast.success("Habit deleted");
  };

  return (
    <div className="space-y-6 relative">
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
            +10 XP
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Completion bar */}
      <div className="bg-surface border border-surface-border rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-brand-400" />
            <span className="font-semibold text-white text-sm">Today&apos;s Progress</span>
          </div>
          <span className="text-brand-400 font-bold text-sm">{completedToday}/{habits.length}</span>
        </div>
        <div className="h-3 bg-dark-300 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <p className="text-text-muted text-xs">{completionPct}% complete</p>
      </div>

      {/* Header row */}
      <div className="flex justify-end">
        <button
          id="btn-open-add-habit"
          onClick={() => setShowModal(true)}
          className="btn-brand flex items-center gap-2 px-4 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Habit</span>
        </button>
      </div>

      {/* Habits list */}
      {habits.length === 0 ? (
        <div className="bg-surface border border-dashed border-surface-border rounded-2xl p-12 text-center space-y-3">
          <p className="text-3xl">🔥</p>
          <p className="text-white font-semibold">No habits yet</p>
          <p className="text-text-muted text-sm">Build your first daily discipline.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              onToggle={handleToggle}
              onCheckSuccess={handleCheckSuccess}
              onEdit={(h) => setEditingHabit(h)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <HabitModal
          skills={skills}
          lifeAreas={lifeAreas}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Edit Modal */}
      {editingHabit && (
        <HabitModal
          habit={editingHabit}
          skills={skills}
          lifeAreas={lifeAreas}
          onClose={() => setEditingHabit(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
