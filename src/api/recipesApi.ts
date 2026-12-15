import axios from 'axios'
import { FALLBACK_TART_IMAGE } from '../recipes'
import { Ingredient, Recipe, RecipePayload } from '../types'
import { firebaseAuth } from '../lib/firebase'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})
api.interceptors.request.use(async config => {
  const user = firebaseAuth.currentUser

  if (user) {
    const token = await user.getIdToken()
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

export const CATEGORY_OPTIONS: { id: number; name: string }[] = [
  { id: 1, name: 'Breakfast' },
  { id: 2, name: 'Lunch' },
  { id: 3, name: 'Dinner' },
  { id: 4, name: 'Dessert' },
  { id: 5, name: 'Vegetarian' },
  { id: 6, name: 'Gluten-free' },
]

export function getCategoryIdByName(categoryName: string): number {
  const match = CATEGORY_OPTIONS.find(
    c => c.name.toLowerCase() === categoryName.trim().toLowerCase(),
  )
  return match ? match.id : 1
}

export function getCategoryNameById(categoryId?: number): string {
  const match = CATEGORY_OPTIONS.find(c => c.id === categoryId)
  return match ? match.name : 'Dinner'
}

function normalizeIngredients(raw: unknown): Ingredient[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map(item => {
      if (item && typeof item === 'object') {
        const obj = item as {
          name?: string
          amount?: string
          unit?: string
          Ingredient?: { name?: string }
        }
        const name = obj.name ?? obj.Ingredient?.name ?? ''
        return {
          name: String(name),
          amount: String(obj.amount ?? ''),
          unit: String(obj.unit ?? ''),
        }
      }
      return { name: '', amount: '', unit: '' }
    })
    .filter(i => i.name.trim().length > 0)
}

export function normalizeRecipe(raw: Record<string, unknown>): Recipe {
  const categoryName =
    (raw.recipeCategory as { name?: string } | undefined)?.name ??
    (typeof raw.category === 'string' && raw.category.trim()
      ? raw.category
      : getCategoryNameById(Number(raw.categoryId)))

  const rawIngredients =
    Array.isArray(raw.recipeIngredients) && raw.recipeIngredients.length > 0
      ? raw.recipeIngredients
      : raw.ingredients

  return {
    id: Number(raw.id),
    ownerId: raw.ownerId !== undefined ? Number(raw.ownerId) : undefined,
    categoryId:
      raw.categoryId !== undefined
        ? Number(raw.categoryId)
        : (raw.recipeCategory as { id?: number } | undefined)?.id ??
        getCategoryIdByName(categoryName),
    title: String(raw.title ?? ''),
    category: categoryName,
    time: Number(raw.time ?? 0),
    servings: raw.servings !== undefined && raw.servings !== null ? Number(raw.servings) : 4,
    difficulty: String(raw.difficulty ?? 'Easy'),
    description: String(raw.description ?? ''),
    image:
      typeof raw.image === 'string' && raw.image.trim()
        ? raw.image
        : FALLBACK_TART_IMAGE,
      author:
        typeof raw.author === 'string' && raw.author.trim()
         ? raw.author
         : (raw.author as { displayName?: string | null } | null)?.displayName
           ||  'Unknown author',
    ingredients: normalizeIngredients(rawIngredients),
    steps: Array.isArray(raw.steps) ? raw.steps.map(s => String(s)) : [],
    recipeCategory: raw.recipeCategory as Recipe['recipeCategory'],
    recipeIngredients: raw.recipeIngredients as Recipe['recipeIngredients'],
  }
}

export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { error?: string; message?: string; errors?: Array<{ path?: Array<string | number>; message?: string }> }
      | undefined
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors
        .map(issue => {
          const field = issue.path?.length ? `${issue.path.join('.')}: ` : ''
          return `${field}${issue.message ?? 'Invalid value'}`
        })
        .join(' · ')
    }
    if (typeof data?.error === 'string' && data.error.trim()) {
      return data.error
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message
    }
    if (err.message) {
      return err.message
    }
  }
  return fallback
}

export async function fetchRecipes(): Promise<Recipe[]> {
  const res = await api.get<Array<Record<string, unknown>>>('/recipes')
  return Array.isArray(res.data) ? res.data.map(normalizeRecipe) : []
}

export async function createRecipe(payload: RecipePayload): Promise<Recipe> {
  const res = await api.post<Record<string, unknown>>('/recipes', payload)
  return normalizeRecipe(res.data)
}

export async function updateRecipe(id: number, payload: RecipePayload): Promise<Recipe> {
  const res = await api.put<Record<string, unknown>>(`/recipes/${id}`, payload)
  return normalizeRecipe(res.data)
}

export async function deleteRecipeApi(id: number): Promise<void> {
  await api.delete(`/recipes/${id}`)
}
export type AuthenticatedUser = {
  id: number
  uid: string
  email: string | null
  displayName: string | null
}

export async function fetchCurrentUser(): Promise<AuthenticatedUser> {
  const response = await api.get<{
    user: AuthenticatedUser
  }>('/me')

  return response.data.user
}