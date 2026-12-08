import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sequelize } from "../db.js";
import { createApp } from "../app.js";
import request from "supertest";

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
    expect(response.body).toEqual({ status: "ok", app: "recipe-book-api" });
  });
});

describe("GET /api/me", () => {
  it("should return 401 if not authenticated", async () => {
    const response = await request(app).get("/api/me");
    expect(response.status).toBe(401);
  });

  describe ("GET /api/recipes", () => {
    it("should return all recipes", async () => {
        const response = await request(app).get("/api/recipes");
        expect(response.status).toBe(200);
    });

    describe("POST /api/recipes", () => {
        it("should return 400 for invalid input", async () =>{
            const response = await request(app)
            .post("/api/recipes")
            .send({});
            expect(response.status).toBe(400);
        }); 

        describe("GET /api/recipes/:id", () => {
            it("should return 404 for missing recipe", async () => {
                const response = await request(app).get("/api/recipes/99999");
                expect(response.status).toBe(404);
            });
        });
    }); 
  });
});

  