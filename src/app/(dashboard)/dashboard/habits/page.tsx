import type { Metadata } from "next";
import { getHabits } from "@/actions/habit.actions";
import { getSkills, getLifeAreas } from "@/actions/skill.actions";
import { HabitsPageClient } from "@/components/habits/HabitsPageClient";

export const metadata: Metadata = { title: "Habits | LifeOS" };

export default async function HabitsPage() {
  const [habits, skills, lifeAreas] = await Promise.all([
    getHabits(),
    getSkills(),
    getLifeAreas(),
  ]);

  const mappedHabits = habits.map((h) => ({
    ...h,
    completedDates: h.logs
      .filter((l) => l.completed)
      .map((l) => new Date(l.date).toISOString()),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Habits</h1>
        <p className="text-[#a1a1a1] text-sm mt-0.5">
          Build daily disciplines that compound over time
        </p>
      </div>

      <HabitsPageClient
        initialHabits={mappedHabits}
        skills={skills}
        lifeAreas={lifeAreas}
      />
    </div>
  );
}
