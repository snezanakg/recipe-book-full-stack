import { Router} from "express";
import {Recipe} from "../models/Recipe.js"

const router = Router();

router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.findAll();
    res.status(200).json(recipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recipes" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findByPk(req.params.id);
    if (recipe) {
      res.status(200).json(recipe);
    } else {
      res.status(404).json({ error: "Recipe not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch recipe" });
  }
});

router.post("/", async (req, res) => {
  try {
    const newRecipe = await Recipe.create(req.body);
    res.status(201).json(newRecipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create recipe" });
  }
});
router.put("/:id", async (req, res) => {
  try {
    const [updatedRowsCount, updatedRows] = await Recipe.update(req.body, {
      where: { id: req.params.id },
      returning: true,
    });
    if (updatedRowsCount > 0) {
      res.status(200).json(updatedRows[0]);
    } else {
      res.status(404).json({ error: "Recipe not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update recipe" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedRowsCount = await Recipe.destroy({ where: { id: req.params.id } });
    if (deletedRowsCount > 0) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: "Recipe not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete recipe" });
  }
});





export default router;