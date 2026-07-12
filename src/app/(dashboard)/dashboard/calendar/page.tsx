import type { Metadata } from "next";
import { getCalendarData } from "@/actions/calendar.actions";
import { CalendarClient } from "@/components/calendar/CalendarClient";

export const metadata: Metadata = {
  title: "Calendar | LifeOS",
};

export default async function CalendarPage() {
  const { goals, habits } = await getCalendarData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white font-display text-glow">Calendar</h1>
        <p className="text-[#a1a1a1] text-sm mt-0.5">
          Plan your week, monitor habit streaks, and keep eye on goal deadlines
        </p>
      </div>

      <CalendarClient initialGoals={goals} initialHabits={habits} />
    </div>
  );
}
