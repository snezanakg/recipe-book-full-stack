import type { Transaction } from "sequelize";
import { Ingredient, RecipeIngredient } from "../models/index.js";
import type { RecipeInput } from "../schemas/recipeSchema.js";

export async function syncRecipeIngredients(
  recipeId: number,
  ingredientsInput: RecipeInput["ingredients"],
  transaction: Transaction,
) {
  await RecipeIngredient.destroy({
    where: { recipeId },
    transaction,
  });

  const mergedByName = new Map<
    string,
    { name: string; amount: string; unit: string }
  >();

  for (const item of ingredientsInput) {
    const cleanName = item.name.trim();
    if (!cleanName) continue;

    const key = cleanName.toLowerCase();

    mergedByName.set(key, {
      name: cleanName,
      amount: item.amount.trim(),
      unit: item.unit.trim(),
    });
  }

  for (const item of mergedByName.values()) {
    const [ingredient] = await Ingredient.findOrCreate({
      where: { name: item.name },
      defaults: { name: item.name },
      transaction,
    });

    await RecipeIngredient.create(
      {
        recipeId,
        ingredientId: ingredient.id,
        amount: item.amount,
        unit: item.unit,
      },
      { transaction },
    );
  }
}