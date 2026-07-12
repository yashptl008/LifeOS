import { z } from "zod";

export const identityCardSchema = z.object({
  statement: z.string().min(1, "Identity statement is required").max(200, "Too long"),
  futureSelf: z.string().max(1000).optional().nullable(),
  qualities: z.array(z.string().max(50)).max(10).default([]),
  leavingBehind: z.string().max(500).optional().nullable(),
  icon: z.string().default("star"),
});

export const updateIdentityCardSchema = identityCardSchema.partial().extend({
  id: z.string().cuid(),
  order: z.number().optional(),
});

export type IdentityCardInput = z.infer<typeof identityCardSchema>;
export type UpdateIdentityCardInput = z.infer<typeof updateIdentityCardSchema>;
