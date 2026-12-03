import type { Sequelize } from "sequelize";
import { Category, initializeCategoryModel } from "./Category.js";
import { Ingredient, initializeIngredientModel } from "./Ingredient.js";
import { initializeRecipeModel, Recipe } from "./Recipe.js";
import {
  initializeRecipeIngredientModel,
  RecipeIngredient,
} from "./RecipeIngredient.js";
import { initializeUserModel, User } from "./User.js";

export function initializeModels(sequelize: Sequelize) {
  initializeUserModel(sequelize);
  initializeCategoryModel(sequelize);
  initializeRecipeModel(sequelize);
  initializeIngredientModel(sequelize);
  initializeRecipeIngredientModel(sequelize);

  User.hasMany(Recipe, { as: "recipes", foreignKey: "ownerId", onDelete: "CASCADE" });
  Recipe.belongsTo(User, { as: "author", foreignKey: "ownerId" });

  Category.hasMany(Recipe, { as: "recipes", foreignKey: "categoryId", onDelete: "RESTRICT" });
  Recipe.belongsTo(Category, { as: "recipeCategory", foreignKey: "categoryId" });

  Recipe.belongsToMany(Ingredient, {
    through: RecipeIngredient,
    as: "ingredientItems",
    foreignKey: "recipeId",
    otherKey: "ingredientId",
  });
  Ingredient.belongsToMany(Recipe, {
    through: RecipeIngredient,
    as: "recipes",
    foreignKey: "ingredientId",
    otherKey: "recipeId",
  });

  Recipe.hasMany(RecipeIngredient, {
    as: "recipeIngredients",
    foreignKey: "recipeId",
    onDelete: "CASCADE",
  });
  RecipeIngredient.belongsTo(Recipe, { foreignKey: "recipeId" });

  Ingredient.hasMany(RecipeIngredient, {
    as: "recipeIngredients",
    foreignKey: "ingredientId",
    onDelete: "RESTRICT",
  });
  RecipeIngredient.belongsTo(Ingredient, { foreignKey: "ingredientId" });
}

export { Category, Ingredient, Recipe, RecipeIngredient, User };