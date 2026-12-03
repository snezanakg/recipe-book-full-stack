import SequelizePackage from "sequelize";
import type {
  CreationOptional,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Sequelize,
} from "sequelize";
import type { Ingredient } from "./Ingredient.js";
import type { Recipe } from "./Recipe.js";

const { DataTypes, Model } = SequelizePackage;

export class RecipeIngredient extends Model<
  InferAttributes<RecipeIngredient>,
  InferCreationAttributes<RecipeIngredient>
> {
  declare id: CreationOptional<number>;
  declare recipeId: ForeignKey<Recipe["id"]>;
  declare ingredientId: ForeignKey<Ingredient["id"]>;
  declare amount: string;
  declare unit: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initializeRecipeIngredientModel(sequelize: Sequelize) {
  RecipeIngredient.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      recipeId: { type: DataTypes.INTEGER, allowNull: false },
      ingredientId: { type: DataTypes.INTEGER, allowNull: false },
      amount: { type: DataTypes.STRING(40), allowNull: false },
      unit: { type: DataTypes.STRING(40), allowNull: false },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      tableName: "recipe_ingredients",
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["recipe_id", "ingredient_id"],
        },
      ],
    },
  );
}