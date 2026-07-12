import { z } from "zod";

export const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required").max(100, "Too long"),
  icon: z.string().default("sparkles"),
});

export const updateSkillSchema = skillSchema.partial().extend({
  id: z.string().cuid(),
  order: z.number().optional(),
});

export type SkillInput = z.infer<typeof skillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
