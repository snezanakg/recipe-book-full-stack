import SequelizePackage from "sequelize";
import type {
  CreationOptional,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Sequelize,
} from "sequelize";
import type { Category } from "./Category.js";
import type { User } from "./User.js";

const { DataTypes, Model } = SequelizePackage;

export type RecipeLegacyIngredient = {
  name: string;
  amount: string;
  unit: string;
};

export class Recipe extends Model<
  InferAttributes<Recipe>,
  InferCreationAttributes<Recipe>
> {
  declare id: CreationOptional<number>;
  declare ownerId: ForeignKey<User["id"]>;
  declare categoryId: ForeignKey<Category["id"]>;
  declare title: string;
  declare description: string;
  declare time: number;
  declare difficulty: string;
  declare image: string;
  declare ingredients: RecipeLegacyIngredient[];
  declare steps: string[];
  declare servings: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initializeRecipeModel(sequelize: Sequelize) {
  Recipe.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      ownerId: { type: DataTypes.INTEGER, allowNull: false },
      categoryId: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING(160), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      time: { type: DataTypes.INTEGER, allowNull: false },
      difficulty: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "Easy",
      },
      image: { type: DataTypes.TEXT, allowNull: false },
      ingredients: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      steps: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      servings: { type: DataTypes.INTEGER, allowNull: true },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: "recipes", underscored: true },
  );
}