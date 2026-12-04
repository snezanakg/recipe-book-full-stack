import cors from "cors";
import express from "express";
import { requireFirebaseAuth } from "./middleware/requireFirebaseAuth.js";
import recipeRoutes from "./routes/recipeRoutes.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/recipes", recipeRoutes);

  app.get("/api/health", (_request, response) => {
    response.status(200).json({ status: "ok", app: "recipe-book-api" });
  });

  app.get("/api/me", requireFirebaseAuth, (_request, response) => {
    response.status(200).json({ user: response.locals.firebaseUser });
  });

  return app;
}
