import "dotenv/config";
import { Sequelize } from "sequelize";
import { initializeModels } from "./models/index.js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Copy backend/.env.example to backend/.env.");
}

export const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: false,
});

initializeModels(sequelize);
