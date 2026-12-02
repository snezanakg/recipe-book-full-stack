import "dotenv/config";
import { createApp } from "./app.js";
import { sequelize } from "./db.js";
import { seedDefaultCategories } from "./models/seedCategories.js";

const port = Number(process.env.PORT ?? 3000);
const app = createApp();

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedDefaultCategories();

    app.listen(port, "0.0.0.0", () => {
      console.log(`Recipe Book API listening on port ${port}`);
    });
  } catch (error) {
    console.error("The API could not connect to PostgreSQL:", error);
    process.exitCode = 1;
  }
}

void startServer();
