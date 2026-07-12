import { z } from "zod";

export const habitSchema = z.object({
  name: z.string().min(1, "Habit name is required").max(100, "Too long"),
  icon: z.string().default("check"),
  xpReward: z.coerce.number().min(1).max(50).default(5),
  frequency: z.enum(["daily", "weekly"]).default("daily"),
  skillId: z.string().optional().nullable(),
  lifeAreaId: z.string().optional().nullable(),
});

export const updateHabitSchema = habitSchema.partial().extend({
  id: z.string().cuid(),
  active: z.boolean().optional(),
  order: z.number().optional(),
});

export type HabitInput = z.infer<typeof habitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
