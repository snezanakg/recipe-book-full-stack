import {describe, it, expect} from 'vitest'
import { recipeSchema } from '../schemas/recipeSchema.js'

 const validRecipe = {
      ownerId: 1,
      categoryId: 1,
      title: 'Pancakes',
      description: 'Test Description',
      time: 20,
      difficulty: 'Easy',
      image: '',
      ingredients: [{name:"Milk", amount: "2", unit: "dl"}],
      steps: [ "Mix the ingredients"],
      servings: 2,
    };
describe('recipeSchema', () => {
  it('should validate a correct recipe', () => {
   
    const result = recipeSchema.safeParse(validRecipe)
    expect(result.success).toBe(true)
  })
  it('should reject an empty recipe', () => {
    const invalidRecipe = {}
    const result = recipeSchema.safeParse(invalidRecipe)
    expect(result.success).toBe(false)
  })
  it('should reject a recipe with negative time', () => {
    const invalidRecipe = { ...validRecipe, time: -10 }
    const result = recipeSchema.safeParse(invalidRecipe)
    expect(result.success).toBe(false)
  })
})
it('should reject a recipe with missing title', () => {
  const invalidRecipe = { ...validRecipe, title: '' }
  const result = recipeSchema.safeParse(invalidRecipe)
  expect(result.success).toBe(false)
})

describe('recipe ownership validation', () => {
  it('should validate a recipe without an ownerId', () => {
    const { ownerId, ...recipe } = validRecipe;

    const result = recipeSchema.safeParse(recipe);

    expect(result.success).toBe(true);
  });

  it('should ignore a client-provided ownerId', () => {
    const result = recipeSchema.parse({
      ...validRecipe,
      ownerId: 999,
    });

    expect(result).not.toHaveProperty('ownerId');
  });
});