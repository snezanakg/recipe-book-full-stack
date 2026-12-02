import { Category } from "./Category.js";

export const DEFAULT_CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Vegetarian",
  "Gluten-free",
] as const;

export async function seedDefaultCategories() {
  for (const name of DEFAULT_CATEGORIES) {
    await Category.findOrCreate({ where: { name }, defaults: { name } });
  }
}
