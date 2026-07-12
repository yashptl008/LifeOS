"use client";

import { useState, useTransition } from "react";
import { Plus, Target, SlidersHorizontal, X, Loader2, Calendar, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createGoal, deleteGoal, updateGoalProgress, updateGoal } from "@/actions/goal.actions";
import type { Goal, GoalType, GoalDifficulty, GoalStatus } from "@/types";
import { differenceInDays, format, parseISO } from "date-fns";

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

interface GoalsClientProps {
  initialGoals: Goal[];
}

const DIFFICULTY_CLASSES: Record<GoalDifficulty, string> = {
  EASY: "badge-easy",
  MEDIUM: "badge-medium",
  HARD: "badge-hard",
};

const DIFFICULTY_LABELS: Record<GoalDifficulty, string> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
};

const TYPE_CLASSES: Record<GoalType, string> = {
  LONG_TERM: "bg-purple-500/20 text-purple-300 border border-purple-500/30",
  SHORT_TERM: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
};

const TYPE_LABELS: Record<GoalType, string> = {
  LONG_TERM: "Long-term",
  SHORT_TERM: "Short-term",
};

function parseDate(d: Date | string | null | undefined): Date | null {
  if (!d) return null;
  if (d instanceof Date) return d;
  const parsed = new Date(d);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function dueDateLabel(dueDate: Date | string | null | undefined): string {
  const parsed = parseDate(dueDate);
  if (!parsed) return "";
  const days = differenceInDays(parsed, new Date());
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `${days}d left`;
}

function GoalCard({
  goal,
  onDelete,
  onProgressUpdate,
  onEdit,
}: {
  goal: Goal;
  onDelete: (id: string) => void;
  onProgressUpdate: (id: string, progress: number) => void;
  onEdit: (goal: Goal) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [localProgress, setLocalProgress] = useState(goal.progress ?? 0);

  const handleDeleteConfirm = () => {
    startTransition(async () => {
      try {
        const result = await deleteGoal(goal.id);
        if (result.success) {
          onDelete(goal.id);
          toast.success("Goal deleted");
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to delete goal");
      }
    });
  };

  const handleProgressChange = (val: number) => {
    setLocalProgress(val);
  };

  const handleProgressCommit = () => {
    startTransition(async () => {
      try {
        await updateGoalProgress(goal.id, localProgress);
        onProgressUpdate(goal.id, localProgress);
      } catch {
        toast.error("Failed to update progress");
        setLocalProgress(goal.progress ?? 0);
      }
    });
  };

  const parsedDueDate = parseDate(goal.dueDate);
  const dueLabel = dueDateLabel(parsedDueDate);
  const isOverdue = parsedDueDate && differenceInDays(parsedDueDate, new Date()) < 0;

  return (
    <div className="bg-surface border border-surface-border rounded-xl p-4 space-y-3 hover:border-brand-500/40 transition-all duration-200 group">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", TYPE_CLASSES[goal.type as GoalType])}>
            {TYPE_LABELS[goal.type as GoalType]}
          </span>
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", DIFFICULTY_CLASSES[goal.difficulty as GoalDifficulty])}>
            {DIFFICULTY_LABELS[goal.difficulty as GoalDifficulty]}
          </span>
        </div>

        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1 rounded-lg text-text-muted hover:text-white hover:bg-dark-200 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer">
                <MoreVertical className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(goal)}>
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
              <AlertDialogTitle>Delete Goal</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>{goal.title}</strong>? This will permanently remove this goal and all associated data.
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

      {/* Title */}
      <h3 className="text-white font-semibold text-sm leading-snug">{goal.title}</h3>

      {/* Description */}
      {goal.description && (
        <p className="text-text-muted text-xs leading-relaxed line-clamp-2">{goal.description}</p>
      )}

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <span className="text-xs text-text-muted flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" />
            Progress
          </span>
          <span className="text-xs font-semibold text-brand-400">{localProgress}%</span>
        </div>
        <div className="h-1.5 bg-dark-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-300"
            style={{ width: `${localProgress}%` }}
          />
        </div>
        <input
          id={`slider-goal-${goal.id}`}
          type="range"
          min={0}
          max={100}
          value={localProgress}
          onChange={(e) => handleProgressChange(Number(e.target.value))}
          onMouseUp={handleProgressCommit}
          onTouchEnd={handleProgressCommit}
          className="w-full h-1 accent-brand-500 cursor-pointer"
        />
      </div>

      {/* Due date */}
      {dueLabel && (
        <div className={cn("flex items-center gap-1 text-xs", isOverdue ? "text-red-400" : "text-text-muted")}>
          <Calendar className="w-3 h-3" />
          <span>{dueLabel}</span>
          {parsedDueDate && (
            <span className="opacity-60">· {format(parsedDueDate, "MMM d, yyyy")}</span>
          )}
        </div>
      )}
    </div>
  );
}

interface GoalFormData {
  title: string;
  description: string;
  type: GoalType;
  difficulty: GoalDifficulty;
  dueDate: string;
}

function GoalModal({
  goal,
  onClose,
  onSaved,
}: {
  goal?: Goal;
  onClose: () => void;
  onSaved: (g: Goal) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const getInitialDateStr = () => {
    if (!goal?.dueDate) return "";
    const parsed = parseDate(goal.dueDate);
    if (!parsed) return "";
    return format(parsed, "yyyy-MM-dd");
  };

  const [form, setForm] = useState<GoalFormData>({
    title: goal?.title ?? "",
    description: goal?.description ?? "",
    type: (goal?.type as GoalType) ?? "SHORT_TERM",
    difficulty: (goal?.difficulty as GoalDifficulty) ?? "MEDIUM",
    dueDate: getInitialDateStr(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title is required"); return; }

    startTransition(async () => {
      try {
        if (goal) {
          const result = await updateGoal({
            id: goal.id,
            title: form.title.trim(),
            description: form.description.trim() || undefined,
            type: form.type,
            difficulty: form.difficulty,
            dueDate: form.dueDate || null,
          });
          if (result.success) {
            onSaved({
              ...goal,
              title: form.title.trim(),
              description: form.description.trim() || null,
              type: form.type,
              difficulty: form.difficulty,
              dueDate: form.dueDate ? new Date(form.dueDate) : null,
            });
            toast.success("Goal updated! 🎯");
            onClose();
          } else {
            toast.error(result.error);
          }
        } else {
          const result = await createGoal({
            title: form.title.trim(),
            description: form.description.trim() || undefined,
            type: form.type,
            difficulty: form.difficulty,
            dueDate: form.dueDate || undefined,
          });
          if (result.success) {
            onSaved(result.data);
            toast.success("Goal created! 🎯");
            onClose();
          } else {
            toast.error(result.error);
          }
        }
      } catch {
        toast.error(goal ? "Failed to update goal" : "Failed to create goal");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface border border-surface-border rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">{goal ? "Edit Goal" : "Add Goal"}</h2>
          <button id="btn-close-goal-modal" onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-200 text-text-muted hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="form-add-goal" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="goal-title" className="text-sm font-medium text-text-muted">Title *</label>
            <input
              id="goal-title"
              type="text"
              required
              placeholder="e.g. Run a marathon"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="goal-description" className="text-sm font-medium text-text-muted">Description</label>
            <textarea
              id="goal-description"
              rows={2}
              placeholder="Describe your goal…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="goal-type" className="text-sm font-medium text-text-muted">Type</label>
              <select
                id="goal-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as GoalType })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              >
                <option value="SHORT_TERM">Short-term</option>
                <option value="LONG_TERM">Long-term</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="goal-difficulty" className="text-sm font-medium text-text-muted">Difficulty</label>
              <select
                id="goal-difficulty"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value as GoalDifficulty })}
                className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="goal-duedate" className="text-sm font-medium text-text-muted">Due Date</label>
            <input
              id="goal-duedate"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>

          <button
            id="btn-submit-goal"
            type="submit"
            disabled={isPending}
            className="btn-brand w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>{isPending ? "Saving…" : goal ? "Save Changes" : "Create Goal"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

const STATUS_COLUMNS: { status: GoalStatus; label: string; color: string }[] = [
  { status: "ACTIVE", label: "Active", color: "text-brand-400" },
  { status: "COMPLETED", label: "Completed", color: "text-green-400" },
  { status: "ARCHIVED", label: "Archived", color: "text-text-muted" },
];

export function GoalsClient({ initialGoals }: GoalsClientProps) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const handleDelete = (id: string) => setGoals((prev) => prev.filter((g) => g.id !== id));
  const handleProgressUpdate = (id: string, progress: number) =>
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        // Automatically determine status on progress update to reflect server-side DB triggers
        const status = progress >= 100 ? "COMPLETED" : "ACTIVE";
        return { ...g, progress, status };
      })
    );

  const handleSaved = (goal: Goal) => {
    setGoals((prev) => {
      const exists = prev.some((g) => g.id === goal.id);
      if (exists) {
        return prev.map((g) => (g.id === goal.id ? goal : g));
      }
      return [goal, ...prev];
    });
  };

  return (
    <>
      {/* Add Goal button */}
      <div className="flex justify-end">
        <button
          id="btn-open-add-goal"
          onClick={() => setShowModal(true)}
          className="btn-brand flex items-center gap-2 px-4 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Goal</span>
        </button>
      </div>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {STATUS_COLUMNS.map(({ status, label, color }) => {
          const col = goals.filter((g) => g.status === status);
          return (
            <div key={status} className="space-y-3">
              {/* Column header */}
              <div className="flex items-center gap-2">
                <Target className={cn("w-4 h-4", color)} />
                <h2 className={cn("font-semibold text-sm", color)}>{label}</h2>
                <span className="ml-auto bg-dark-200 text-text-muted text-xs px-2 py-0.5 rounded-full border border-surface-border">
                  {col.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-3 min-h-[120px]">
                {col.length === 0 ? (
                  <div className="bg-surface border border-dashed border-surface-border rounded-xl p-6 text-center">
                    <p className="text-text-muted text-xs">No {label.toLowerCase()} goals</p>
                  </div>
                ) : (
                  col.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      onDelete={handleDelete}
                      onProgressUpdate={handleProgressUpdate}
                      onEdit={(g) => setEditingGoal(g)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Modal */}
      {showModal && (
        <GoalModal onClose={() => setShowModal(false)} onSaved={handleSaved} />
      )}

      {/* Edit Modal */}
      {editingGoal && (
        <GoalModal goal={editingGoal} onClose={() => setEditingGoal(null)} onSaved={handleSaved} />
      )}
    </>
  );
}
