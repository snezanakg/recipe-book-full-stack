export type Page =
  | 'browse'
  | 'detail'
  | 'signin'
  | 'form'
  | 'mine'
  | 'seasonal'
  | 'guides'
  | 'story'
  | 'community'
  | 'contact'

export type Ingredient = {
  name: string
  amount: string
  unit: string
}

export type BackendCategory = {
  id: number
  name: string
}

export type BackendRecipeIngredient = {
  id?: number
  recipeId?: number
  ingredientId?: number
  amount: string
  unit: string
  Ingredient?: {
    id: number
    name: string
  }
}

export type Recipe = {
  id: number
  ownerId?: number
  categoryId?: number
  title: string
  category: string
  time: number
  servings?: number
  difficulty: string
  description: string
  image: string
  author: string
  ingredients: Ingredient[]
  steps: string[]
  recipeCategory?: BackendCategory
  recipeIngredients?: BackendRecipeIngredient[]
}

export type RecipePayload = {
  ownerId: number
  categoryId: number
  title: string
  description: string
  time: number
  difficulty: string
  image: string
  ingredients: Ingredient[]
  steps: string[]
  servings: number
}