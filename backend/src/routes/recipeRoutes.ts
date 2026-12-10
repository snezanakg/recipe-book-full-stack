import { requireFirebaseAuth } from "../middleware/requireFirebaseAuth.js";
import { requireDatabaseUser } from "../middleware/requireDatabaseUser.js";
import { Router } from "express";
import type { Transaction } from "sequelize";
import { sequelize } from "../db.js";
import {
  Category,
  Ingredient,
  Recipe,
  RecipeIngredient,
  User,
} from "../models/index.js";
import {
  recipeSchema,
  type RecipeInput,
} from "../schemas/recipeSchema.js";

const router = Router();

const recipeIncludes = [
    {
    model: User,
    as: "author",
    attributes: ["id", "displayName"],
  },
  {
    model: Category,
    as: "recipeCategory",
    attributes: ["id", "name"],
  },
  {
    model: RecipeIngredient,
    as: "recipeIngredients",
    attributes: ["id", "recipeId", "ingredientId", "amount", "unit"],
    include: [
      {
        model: Ingredient,
        as: "Ingredient",
        attributes: ["id", "name"],
      },
    ],
  },
];

async function syncRecipeIngredients(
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

router.get("/", async (_req, res) => {
  try {
    const recipes = await Recipe.findAll({
      include: recipeIncludes,
      order: [["id", "ASC"]],
    });
    res.status(200).json(recipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recipes" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const recipeId = Number(req.params.id);
    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      res.status(400).json({ error: "Invalid recipe id" });
      return;
    }

    const recipe = await Recipe.findByPk(recipeId, {
      include: recipeIncludes,
    });

    if (recipe) {
      res.status(200).json(recipe);
    } else {
      res.status(404).json({ error: "Recipe not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recipe" });
  }
});

router.post("/", requireFirebaseAuth, requireDatabaseUser, async (req, res) => {
  try {
    const parsed = recipeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ errors: parsed.error.issues });
      return;
    }

    const data = parsed.data;
    const category = await Category.findByPk(data.categoryId);
    if (!category) {
      res.status(400).json({ error: "Invalid categoryId: category not found" });
      return;
    }

    const createdRecipeId = await sequelize.transaction(async (transaction) => {
      const newRecipe = await Recipe.create(
        {
          ownerId: res.locals.databaseUser.id,
          categoryId: data.categoryId,
          title: data.title,
          description: data.description,
          time: data.time,
          difficulty: data.difficulty,
          image: data.image,
          ingredients: data.ingredients,
          steps: data.steps,
          servings: data.servings ?? null,
        },
        { transaction },
      );

      await syncRecipeIngredients(newRecipe.id, data.ingredients, transaction);
      return newRecipe.id;
    });

    const createdRecipe = await Recipe.findByPk(createdRecipeId, {
      include: recipeIncludes,
    });

    res.status(201).json(createdRecipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create recipe" });
  }
});

router.put("/:id", requireFirebaseAuth, requireDatabaseUser, async (req, res) => {
  try {
    const recipeId = Number(req.params.id);
    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      res.status(400).json({ error: "Invalid recipe id" });
      return;
    }

    const parsed = recipeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ errors: parsed.error.issues });
      return;
    }

    const data = parsed.data;
    const category = await Category.findByPk(data.categoryId);
    if (!category) {
      res.status(400).json({ error: "Invalid categoryId: category not found" });
      return;
    }

    const updated = await sequelize.transaction(async (transaction) => {
      const existingRecipe = await Recipe.findByPk(recipeId, { transaction });
     if (!existingRecipe) {
  return "not-found";
}

if (existingRecipe.ownerId !== res.locals.databaseUser.id) {
  return "forbidden";
}
      await existingRecipe.update(
        {
          categoryId: data.categoryId,
          title: data.title,
          description: data.description,
          time: data.time,
          difficulty: data.difficulty,
          image: data.image,
          ingredients: data.ingredients,
          steps: data.steps,
          servings: data.servings ?? null,
        },
        { transaction },
      );

      await syncRecipeIngredients(existingRecipe.id, data.ingredients, transaction);
      return "updated";
    });

   if (updated === "not-found") {
  res.status(404).json({ error: "Recipe not found" });
  return;
}

if (updated === "forbidden") {
  res.status(403).json({
    error: "You can only edit your own recipes.",
  });
  return;
}
    const updatedRecipe = await Recipe.findByPk(recipeId, {
      include: recipeIncludes,
    });

    res.status(200).json(updatedRecipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update recipe" });
  }
});

router.delete(
  "/:id",
  requireFirebaseAuth,
  requireDatabaseUser,
  async (req, res) => {
    try {
      const recipeId = Number(req.params.id);

      if (!Number.isInteger(recipeId) || recipeId <= 0) {
        res.status(400).json({ error: "Invalid recipe id" });
        return;
      }

      const recipe = await Recipe.findByPk(recipeId);

      if (!recipe) {
        res.status(404).json({ error: "Recipe not found" });
        return;
      }

      if (recipe.ownerId !== res.locals.databaseUser.id) {
        res.status(403).json({
          error: "You can only delete your own recipes.",
        });
        return;
      }

      const deletedRowsCount = await Recipe.destroy({
        where: {
          id: recipeId,
          ownerId: res.locals.databaseUser.id,
        },
      });

      if (deletedRowsCount > 0) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Recipe not found" });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to delete recipe" });
    }
  },
);




export default router;