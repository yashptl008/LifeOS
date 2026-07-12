import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getHabits } from "@/actions/habit.actions";
import { getGoals } from "@/actions/goal.actions";
import { getSkills, getLifeAreas, getWeeklyXPTotal } from "@/actions/skill.actions";
import { getIdentityCards } from "@/actions/identity.actions";
import HabitChecklist from "@/components/dashboard/HabitChecklist";
import XPBar from "@/components/dashboard/SkillBar";
import { Target, Sparkles, CheckSquare, User2, Zap, TrendingUp } from "lucide-react";
import { formatDate, getDaysUntil } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [habits, goals, skills, lifeAreas, identityCards, weeklyXP] =
    await Promise.all([
      getHabits(),
      getGoals(),
      getSkills(),
      getLifeAreas(),
      getIdentityCards(),
      getWeeklyXPTotal(),
    ]);

  const todayStr = new Date().toISOString().split("T")[0];
  const activeGoals = goals.filter((g) => g.status === "ACTIVE");
  const todayHabits = habits.filter((h) => h.frequency === "daily");
  const completedToday = todayHabits.filter((h) =>
    h.logs.some(
      (l) =>
        new Date(l.date).toISOString().split("T")[0] === todayStr && l.completed
    )
  ).length;

  const topIdentity = identityCards[0];
  const topSkill = [...skills].sort((a, b) => b.level - a.level)[0];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            {greeting()}, {session.user.name?.split(" ")[0] ?? "Champion"} 👋
          </h1>
          <p className="text-[#a1a1a1] mt-1">{formatDate(new Date())}</p>
        </div>
        <div className="flex items-center gap-2 bg-surface px-4 py-2.5 rounded-xl border border-surface-border">
          <Zap className="w-4 h-4 text-brand-400" />
          <span className="text-white font-semibold">{weeklyXP}</span>
          <span className="text-[#a1a1a1] text-sm">XP this week</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Today's Habits",
            value: `${completedToday}/${todayHabits.length}`,
            icon: <CheckSquare className="w-5 h-5 text-green-400" />,
            color: "green",
          },
          {
            label: "Active Goals",
            value: activeGoals.length,
            icon: <Target className="w-5 h-5 text-blue-400" />,
            color: "blue",
          },
          {
            label: "Skills",
            value: skills.length,
            icon: <Sparkles className="w-5 h-5 text-brand-400" />,
            color: "brand",
          },
          {
            label: "Identity Cards",
            value: identityCards.length,
            icon: <User2 className="w-5 h-5 text-purple-400" />,
            color: "purple",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-surface border border-surface-border rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              {stat.icon}
              <span className="text-[#a1a1a1] text-xs font-medium">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-white font-display">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Identity Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              <User2 className="w-4 h-4 text-brand-400" />
              Today&apos;s Identity
            </h2>
            <Link
              href="/dashboard/identity"
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              Manage →
            </Link>
          </div>
          {topIdentity ? (
            <div className="space-y-3">
              <p className="text-white font-medium leading-relaxed">
                &ldquo;{topIdentity.statement}&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5">
                {topIdentity.qualities.slice(0, 4).map((q) => (
                  <span
                    key={q}
                    className="px-2 py-0.5 bg-brand-500/15 text-brand-300 rounded-full text-xs border border-brand-500/20"
                  >
                    {q}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <User2 className="w-8 h-8 text-[#3f3f3f] mx-auto mb-2" />
              <p className="text-[#a1a1a1] text-sm">No identity cards yet</p>
              <Link
                href="/dashboard/identity"
                className="text-brand-400 text-sm hover:underline mt-1 block"
              >
                Create your first →
              </Link>
            </div>
          )}
        </div>

        {/* Today's Habits */}
        <div className="bg-surface border border-surface-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-green-400" />
              Today&apos;s Habits
            </h2>
            <Link
              href="/dashboard/habits"
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              All Habits →
            </Link>
          </div>
          <div className="mb-3">
            <div className="flex justify-between text-xs text-[#a1a1a1] mb-1">
              <span>Progress</span>
              <span>
                {completedToday}/{todayHabits.length} done
              </span>
            </div>
            <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
              <div
                className="xp-bar-fill h-full rounded-full"
                style={{
                  width: `${todayHabits.length > 0 ? (completedToday / todayHabits.length) * 100 : 0}%`,
                  background: "linear-gradient(90deg, #22c55e, #4ade80)",
                }}
              />
            </div>
          </div>
          <HabitChecklist habits={todayHabits.slice(0, 5)} compact />
          {todayHabits.length === 0 && (
            <div className="text-center py-4">
              <p className="text-[#a1a1a1] text-sm">No habits for today</p>
              <Link
                href="/dashboard/habits"
                className="text-brand-400 text-sm hover:underline"
              >
                Add your first habit →
              </Link>
            </div>
          )}
        </div>

        {/* Active Goals */}
        <div className="bg-surface border border-surface-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-400" />
              Active Goals
            </h2>
            <Link
              href="/dashboard/goals"
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              All Goals →
            </Link>
          </div>
          <div className="space-y-3">
            {activeGoals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white font-medium truncate pr-2">
                    {goal.title}
                  </span>
                  <span className="text-xs text-[#a1a1a1] flex-shrink-0">
                    {goal.progress}%
                  </span>
                </div>
                <div className="h-1.5 bg-[#2a2a2a] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${goal.progress}%`,
                      background:
                        goal.difficulty === "HARD"
                          ? "linear-gradient(90deg, #ef4444, #f87171)"
                          : goal.difficulty === "MEDIUM"
                          ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                          : "linear-gradient(90deg, #22c55e, #4ade80)",
                    }}
                  />
                </div>
                {goal.dueDate && (
                  <p className="text-[10px] text-[#666]">
                    {getDaysUntil(goal.dueDate) > 0
                      ? `${getDaysUntil(goal.dueDate)} days left`
                      : "Overdue"}
                  </p>
                )}
              </div>
            ))}
            {activeGoals.length === 0 && (
              <div className="text-center py-4">
                <Target className="w-8 h-8 text-[#3f3f3f] mx-auto mb-2" />
                <p className="text-[#a1a1a1] text-sm">No active goals</p>
                <Link
                  href="/dashboard/goals"
                  className="text-brand-400 text-sm hover:underline"
                >
                  Set your first goal →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Skills Row */}
      {(skills.length > 0 || lifeAreas.length > 0) && (
        <div className="grid md:grid-cols-2 gap-6">
          {skills.length > 0 && (
            <div className="bg-surface border border-surface-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  Top Skills
                </h2>
                <Link href="/dashboard/skills" className="text-xs text-brand-400 hover:text-brand-300">
                  View All →
                </Link>
              </div>
              <div className="space-y-4">
                {skills.slice(0, 3).map((skill) => (
                  <XPBar
                    key={skill.id}
                    name={skill.name}
                    xp={skill.xp}
                    xpToNext={skill.xpToNext}
                    level={skill.level}
                    compact
                  />
                ))}
              </div>
            </div>
          )}

          {lifeAreas.length > 0 && (
            <div className="bg-surface border border-surface-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  Life Areas
                </h2>
                <Link href="/dashboard/skills" className="text-xs text-brand-400 hover:text-brand-300">
                  View All →
                </Link>
              </div>
              <div className="space-y-4">
                {lifeAreas.slice(0, 3).map((area) => (
                  <XPBar
                    key={area.id}
                    name={area.name}
                    xp={area.xp}
                    xpToNext={area.xpToNext}
                    level={area.level}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
