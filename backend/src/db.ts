import "dotenv/config";
import { Sequelize } from "sequelize";
import { initializeModels } from "./models/index.js";

const databaseUrl = process.env.NODE_ENV === "test" 
  ? process.env.TEST_DATABASE_URL
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Copy backend/.env.example to backend/.env.");
}

export const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: false,
});

initializeModels(sequelize);
