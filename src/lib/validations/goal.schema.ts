import { z } from "zod";

export const goalSchema = z.object({
  title: z.string().min(1, "Goal title is required").max(200, "Too long"),
  description: z.string().max(1000).optional().nullable(),
  type: z.enum(["LONG_TERM", "SHORT_TERM"]).default("LONG_TERM"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  dueDate: z.string().optional().nullable(),
  lifeAreaId: z.string().optional().nullable(),
});

export const updateGoalSchema = goalSchema.partial().extend({
  id: z.string().cuid(),
  progress: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
});

export type GoalInput = z.infer<typeof goalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
