import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sequelize } from "../db.js";
import { createApp } from "../app.js";
import { Category, User, Recipe } from "../models/index.js";
import request from "supertest";
vi.mock("../firebase/admin.js", () => ({
  getFirebaseAdminAuth: () => ({
    verifyIdToken: async (token: string) => {
      if (token === "owner-token") {
        return {
          uid: "test-recipe-owner",
          email: "owner@example.com",
          name: "Test Owner",
        };
      }

      if (token === "other-user-token") {
        return {
          uid: "test-other-user",
          email: "other@example.com",
          name: "Other User",
        };
      }

      throw new Error("Invalid token");
    },
  }),
}));
const app = createApp();

beforeAll(async () => {
  await sequelize.sync();
});

afterAll(async () => {
  await sequelize.close();
});

describe("GET /api/health", () => {
  it("should return status ok", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      app: "recipe-book-api",

    });
  });
});

describe("GET /api/me", () => {
  it("should return 401 if not authenticated", async () => {
    const response = await request(app).get("/api/me");

    expect(response.status).toBe(401);
  });
});

describe("GET /api/recipes", () => {
  it("should return all recipes", async () => {
    const response = await request(app).get("/api/recipes");

    expect(response.status).toBe(200);
  });
});

describe("GET /api/recipes/:id", () => {
  it("should return 404 for missing recipe", async () => {
    const response = await request(app).get("/api/recipes/99999");

    expect(response.status).toBe(404);
  });
});

describe("Protected recipe actions", () => {
  it("should reject unauthenticated recipe creation", async () => {
    const response = await request(app)
      .post("/api/recipes")
      .send({});

    expect(response.status).toBe(401);
  });

  it("should reject unauthenticated recipe editing", async () => {
    const response = await request(app)
      .put("/api/recipes/1")
      .send({});

    expect(response.status).toBe(401);
  });

  it("should reject unauthenticated recipe deletion", async () => {
    const response = await request(app)
      .delete("/api/recipes/1");

    expect(response.status).toBe(401);
  });

  it("should reject an invalid authentication token", async () => {
    const response = await request(app)
      .post("/api/recipes")
      .set("Authorization", "Bearer invalid-token")
      .send({});

    expect(response.status).toBe(401);
  });
});
describe("Authenticated recipe ownership", () => {
  let categoryId: number;
  let ownerId: number;
  let otherUserId: number;
  let recipeId: number;

  beforeAll(async () => {
    const [category] = await Category.findOrCreate({
      where: { name: "Test Ownership Category" },
      defaults: { name: "Test Ownership Category" },
    });

    categoryId = category.id;

    const owner = await request(app)
      .get("/api/me")
      .set("Authorization", "Bearer owner-token");

    expect(owner.status).toBe(200);
    ownerId = owner.body.user.id;

    const otherUser = await request(app)
      .get("/api/me")
      .set("Authorization", "Bearer other-user-token");

    expect(otherUser.status).toBe(200);
    otherUserId = otherUser.body.user.id;

    expect(ownerId).not.toBe(otherUserId);
  });

  function recipePayload() {
    return {
      categoryId,
      title: "Test Pancakes",
      description: "Recipe for ownership testing",
      time: 20,
      difficulty: "Easy",
      image: "",
      ingredients: [],
      steps: ["Mix the ingredients"],
      servings: 2,
    };
  }

  it("should reject invalid authenticated input", async () => {
    const response = await request(app)
      .post("/api/recipes")
      .set("Authorization", "Bearer owner-token")
      .send({});

    expect(response.status).toBe(400);
  });

  it("should create a recipe for the authenticated owner", async () => {
    const response = await request(app)
      .post("/api/recipes")
      .set("Authorization", "Bearer owner-token")
      .send({
        ...recipePayload(),
        ownerId: otherUserId,
      });

    expect(response.status).toBe(201);
    expect(response.body.ownerId).toBe(ownerId);

    recipeId = response.body.id;
  });

  it("should allow the owner to edit their recipe", async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}`)
      .set("Authorization", "Bearer owner-token")
      .send({
        ...recipePayload(),
        title: "Updated Test Pancakes",
        ownerId: otherUserId,
      });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Updated Test Pancakes");
    expect(response.body.ownerId).toBe(ownerId);
  });

  it("should prevent another user from editing the recipe", async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}`)
      .set("Authorization", "Bearer other-user-token")
      .send(recipePayload());

    expect(response.status).toBe(403);
  });

  it("should prevent another user from deleting the recipe", async () => {
    const response = await request(app)
      .delete(`/api/recipes/${recipeId}`)
      .set("Authorization", "Bearer other-user-token");

    expect(response.status).toBe(403);

    const recipe = await Recipe.findByPk(recipeId);
    expect(recipe).not.toBeNull();
    expect(recipe?.ownerId).toBe(ownerId);
    expect(recipe?.title).toBe("Updated Test Pancakes");
  });

  it("should allow the owner to delete their recipe", async () => {
    const response = await request(app)
      .delete(`/api/recipes/${recipeId}`)
      .set("Authorization", "Bearer owner-token");

    expect(response.status).toBe(204);

    const recipe = await Recipe.findByPk(recipeId);
    expect(recipe).toBeNull();
  });

  afterAll(async () => {
    if (recipeId) {
      await Recipe.destroy({ where: { id: recipeId } });
    }

    await User.destroy({
      where: {
        firebaseUid: ["test-recipe-owner", "test-other-user"],
      },
    });

    if (categoryId) {
      await Category.destroy({ where: { id: categoryId } });
    }
  });
});