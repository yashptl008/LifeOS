import type { Metadata } from "next";
import { getGoals } from "@/actions/goal.actions";
import { GoalsClient } from "@/components/goals/GoalsClient";

export const metadata: Metadata = { title: "Goals | LifeOS" };

export default async function GoalsPage() {
  const goals = await getGoals();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Goals</h1>
          <p className="text-text-muted text-sm mt-0.5">
            Track your long-term and short-term objectives
          </p>
        </div>
      </div>

      {/* Client component handles all interactivity */}
      <GoalsClient initialGoals={goals} />
    </div>
  );
}
