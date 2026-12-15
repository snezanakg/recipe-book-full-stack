import "dotenv/config";
import { readFileSync } from "node:fs";
import { sequelize } from "../db.js";
import { Category, Recipe, User } from "./index.js";
import { seedDefaultCategories } from "./seedCategories.js";
import { syncRecipeIngredients } from "../services/recipeIngredients.js";

type StarterRecipe = {
  title: string;
  category: string;
  description: string;
  time: number;
  difficulty: string;
  image: string;
  author: string;
  ingredients: {
    name: string;
    amount: string;
    unit: string;
  }[];
  steps: string[];
};

const recipes: StarterRecipe[] = JSON.parse(
  readFileSync(
    new URL("./starterRecipes.json", import.meta.url),
    "utf8",
  ),
);

async function seedRecipes() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Recipe seeding is for development only.");
  }

  await sequelize.authenticate();
  await seedDefaultCategories();

  for (const recipe of recipes) {
    const firebaseUid =
      "seed-" + recipe.author.toLowerCase().replace(/\s+/g, "-");

    const [user] = await User.findOrCreate({
      where: { firebaseUid },
      defaults: {
        firebaseUid,
        displayName: recipe.author,
        email: null,
      },
    });

    const category = await Category.findOne({
      where: { name: recipe.category },
    });

    if (!category) {
      throw new Error(`Category not found: ${recipe.category}`);
    }

    const existing = await Recipe.findOne({
      where: {
        title: recipe.title,
        ownerId: user.id,
      },
    });

    if (existing) {
      console.log(`Already exists: ${recipe.title}`);
      continue;
    }

    await sequelize.transaction(async (transaction) => {
      const newRecipe = await Recipe.create(
        {
          ownerId: user.id,
          categoryId: category.id,
          title: recipe.title,
          description: recipe.description,
          time: recipe.time,
          difficulty: recipe.difficulty,
          image: recipe.image,
          ingredients: recipe.ingredients,
          steps: recipe.steps,
          servings: null,
        },
        { transaction },
      );

      await syncRecipeIngredients(
        newRecipe.id,
        recipe.ingredients,
        transaction,
      );
    });

    console.log(`Created: ${recipe.title}`);
  }

  console.log("Recipe seeding completed.");
}

seedRecipes()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });