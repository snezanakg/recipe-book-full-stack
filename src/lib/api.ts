import axios from 'axios'
import type { Ingredient, Recipe } from '../types'
import { FALLBACK_TART_IMAGE } from '../recipes'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
})

type ApiRecipe = {
  id: number
  ownerId: number
  categoryId: number
  title: string
  description: string
  time: number
  difficulty: string
  image: string
  ingredients: Ingredient[]
  steps: string[]
  servings: number | null
  recipeCategory?: {
    id: number
    name: string
  } | null
  author?: {
    id: number
    displayName: string | null
  } | null
}
function mapRecipe(recipe: ApiRecipe): Recipe {
  return {
    id: recipe.id,
    ownerId: recipe.ownerId,
    categoryId: recipe.categoryId,
    title: recipe.title,
    category: recipe.recipeCategory?.name || 'Uncategorized',
    time: recipe.time,
    servings: recipe.servings ?? 4,
    difficulty: recipe.difficulty,
    description: recipe.description,
    image: recipe.image || FALLBACK_TART_IMAGE,
    author: recipe.author?.displayName || 'Unknown author',
    ingredients: recipe.ingredients || [],
    steps: recipe.steps || [],
  }
}
export async function getRecipes(): Promise<Recipe[]> {
  const response = await api.get<ApiRecipe[]>('/recipes')
  return response.data.map(mapRecipe)
}

export async function getRecipe(id: number): Promise<Recipe> {
  const response = await api.get<ApiRecipe>(`/recipes/${id}`)
  return mapRecipe(response.data)
}