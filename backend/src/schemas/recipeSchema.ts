import { z } from "zod";

export const recipeSchema = z.object({
  ownerId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  title: z.string().trim().min(1).max(160),
  description: z.string().min(1),
  time: z.number().int().positive(),
  difficulty: z.string().min(1).max(40),
  image: z.string(),
  ingredients: z.array(
    z.object({
      name: z.string().min(1),
      amount: z.string(),
      unit: z.string(),
    })
  ),
  steps: z.array(z.string().min(1)),
  servings: z.number().int().positive().nullable().optional(),
});

export type RecipeInput = z.infer<typeof recipeSchema>;