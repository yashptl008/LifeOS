import type { Metadata } from "next";
import { getSkills, getLifeAreas } from "@/actions/skill.actions";
import { SkillsPageClient } from "@/components/skills/SkillsPageClient";

export const metadata: Metadata = { title: "Skills & Life Areas | LifeOS" };

export default async function SkillsPage() {
  const [skills, lifeAreas] = await Promise.all([getSkills(), getLifeAreas()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Skills &amp; Life Areas</h1>
        <p className="text-text-muted text-sm mt-0.5">
          Level up your abilities and balance your life
        </p>
      </div>

      <SkillsPageClient initialSkills={skills} initialLifeAreas={lifeAreas} />
    </div>
  );
}
