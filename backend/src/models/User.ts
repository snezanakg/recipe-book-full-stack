import SequelizePackage from "sequelize";
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  Sequelize,
} from "sequelize";

const { DataTypes, Model } = SequelizePackage;

export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  declare id: CreationOptional<number>;
  declare firebaseUid: string;
  declare email: string | null;
  declare displayName: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initializeUserModel(sequelize: Sequelize) {
  User.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      firebaseUid: { type: DataTypes.STRING(128), allowNull: false, unique: true },
      email: { type: DataTypes.STRING(254), allowNull: true },
      displayName: { type: DataTypes.STRING(120), allowNull: true },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: "users", underscored: true },
  );
}