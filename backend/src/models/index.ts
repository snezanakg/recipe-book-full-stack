import type { Sequelize } from "sequelize";
import { Category, initializeCategoryModel } from "./Category.js";
import { initializeRecipeModel, Recipe } from "./Recipe.js";
import { initializeUserModel, User } from "./User.js";

export function initializeModels(sequelize: Sequelize) {
  initializeUserModel(sequelize);
  initializeCategoryModel(sequelize);
  initializeRecipeModel(sequelize);

  User.hasMany(Recipe, { as: "recipes", foreignKey: "ownerId", onDelete: "CASCADE" });
  Recipe.belongsTo(User, { as: "author", foreignKey: "ownerId" });
  Category.hasMany(Recipe, { as: "recipes", foreignKey: "categoryId", onDelete: "RESTRICT" });
  Recipe.belongsTo(Category, { as: "recipeCategory", foreignKey: "categoryId" });
}

export { Category, Recipe, User };
