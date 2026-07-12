"use client";

import { useState, useTransition } from "react";
import { Plus, X, Loader2, Zap, TrendingUp, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createSkill, deleteSkill, updateSkill } from "@/actions/skill.actions";
import type { SkillWithProgress, LifeAreaWithProgress, Skill, LifeArea } from "@/types";
import SkillBar from "@/components/dashboard/SkillBar";
import * as LucideIcons from "lucide-react";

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

interface SkillsPageClientProps {
  initialSkills: SkillWithProgress[];
  initialLifeAreas: LifeAreaWithProgress[];
}

function getIcon(name: string) {
  const key = name as keyof typeof LucideIcons;
  const Comp = LucideIcons[key] as React.ElementType | undefined;
  return Comp ?? LucideIcons.Circle;
}

function SkillRow({
  skill,
  onEdit,
  onDelete,
}: {
  skill: Skill;
  onEdit: (skill: Skill) => void;
  onDelete: (id: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const Icon = getIcon(skill.icon ?? "Zap");

  const handleDeleteConfirm = () => {
    startTransition(async () => {
      try {
        const result = await deleteSkill(skill.id);
        if (result.success) {
          onDelete(skill.id);
          toast.success("Skill deleted");
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to delete skill");
      }
    });
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-200/60 transition-colors group">
      <div className="w-9 h-9 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-brand-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-white text-sm font-medium truncate">{skill.name}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/25 flex-shrink-0">
            Lv.{skill.level}
          </span>
        </div>
        <SkillBar xp={skill.xp} xpToNext={skill.xpToNext} level={skill.level} name={skill.name} compact />
      </div>

      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 rounded-lg text-text-muted hover:text-white hover:bg-dark-200 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer flex-shrink-0">
              <MoreVertical className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(skill)}>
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
            <AlertDialogTitle>Delete Skill</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{skill.name}</strong>? This will permanently remove this skill and delete its associations from any habits.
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
  );
}

function LifeAreaRow({ area }: { area: LifeArea }) {
  const Icon = getIcon(area.icon ?? "Circle");
  const xpToNext = (area.level ?? 1) * 100;
  const xpPercent = Math.min(((area.xp ?? 0) / xpToNext) * 100, 100);

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-200/60 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-brand-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-white text-sm font-medium truncate">{area.name}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/25 flex-shrink-0">
            Lv.{area.level ?? 1}
          </span>
        </div>
        <div className="h-1.5 bg-[#2a2a2a] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${xpPercent}%`, background: "linear-gradient(90deg, #e91e63, #f472b6)" }}
          />
        </div>
        <p className="text-[#a1a1a1] text-xs mt-0.5">{area.xp ?? 0} / {xpToNext} XP</p>
      </div>
    </div>
  );
}

function SkillModal({
  skill,
  onClose,
  onSaved,
}: {
  skill?: Skill;
  onClose: () => void;
  onSaved: (s: Skill) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: skill?.name ?? "",
    icon: skill?.icon ?? "Zap",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    startTransition(async () => {
      try {
        if (skill) {
          const result = await updateSkill({
            id: skill.id,
            name: form.name.trim(),
            icon: form.icon.trim() || undefined,
          });
          if (result.success) {
            onSaved({
              ...skill,
              name: form.name.trim(),
              icon: form.icon.trim(),
            });
            toast.success("Skill updated!");
            onClose();
          } else {
            toast.error(result.error);
          }
        } else {
          const result = await createSkill({
            name: form.name.trim(),
            icon: form.icon.trim() || undefined,
          });
          if (result.success) {
            onSaved(result.data);
            toast.success("Skill added!");
            onClose();
          } else {
            toast.error(result.error);
          }
        }
      } catch {
        toast.error(skill ? "Failed to update skill" : "Failed to add skill");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface border border-surface-border rounded-2xl p-6 w-full max-w-sm shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white">{skill ? "Edit Skill" : "Add Skill"}</h3>
          <button id="btn-close-skill-modal" onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-200 text-text-muted hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form id="form-add-skill" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="skill-name" className="text-sm font-medium text-text-muted">Name</label>
            <input
              id="skill-name"
              type="text"
              required
              placeholder="e.g. Programming"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="skill-icon" className="text-sm font-medium text-text-muted">Icon (Lucide name)</label>
            <input
              id="skill-icon"
              type="text"
              placeholder="Zap"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>
          <button
            id="btn-submit-skill"
            type="submit"
            disabled={isPending}
            className="btn-brand w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>{isPending ? "Saving…" : skill ? "Save Changes" : "Add Skill"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function SkillsPageClient({ initialSkills, initialLifeAreas }: SkillsPageClientProps) {
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [lifeAreas, setLifeAreas] = useState<LifeArea[]>(initialLifeAreas);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  const handleSaved = (skill: Skill) => {
    setSkills((prev) => {
      const exists = prev.some((s) => s.id === skill.id);
      if (exists) {
        return prev.map((s) => (s.id === skill.id ? skill : s));
      }
      return [skill, ...prev];
    });
  };

  const handleDelete = (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Skills card */}
      <div className="bg-surface border border-surface-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-400" />
            <h2 className="font-semibold text-white text-sm">Skills</h2>
            <span className="text-xs text-text-muted bg-dark-200 px-2 py-0.5 rounded-full border border-surface-border">
              {skills.length}
            </span>
          </div>
          <button
            id="btn-add-skill"
            onClick={() => setShowSkillModal(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-brand-500/15 text-brand-300 border border-brand-500/25 hover:bg-brand-500/25 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        <div className="p-3 space-y-1">
          {skills.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-8">No skills yet</p>
          ) : (
            skills.map((skill) => (
              <SkillRow
                key={skill.id}
                skill={skill}
                onEdit={(s) => setEditingSkill(s)}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>

      {/* Life Areas card */}
      <div className="bg-surface border border-surface-border rounded-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-surface-border">
          <TrendingUp className="w-4 h-4 text-brand-400" />
          <h2 className="font-semibold text-white text-sm">Life Areas</h2>
          <span className="text-xs text-text-muted bg-dark-200 px-2 py-0.5 rounded-full border border-surface-border">
            {lifeAreas.length}
          </span>
        </div>

        <div className="p-3 space-y-1">
          {lifeAreas.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-8">No life areas yet</p>
          ) : (
            lifeAreas.map((area) => <LifeAreaRow key={area.id} area={area} />)
          )}
        </div>
      </div>

      {/* Create Skill Modal */}
      {showSkillModal && (
        <SkillModal
          onClose={() => setShowSkillModal(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Edit Skill Modal */}
      {editingSkill && (
        <SkillModal
          skill={editingSkill}
          onClose={() => setEditingSkill(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
