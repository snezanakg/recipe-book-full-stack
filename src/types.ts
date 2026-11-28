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

export type Recipe = {
  id: number
  title: string
  category: string
  time: number
  difficulty: string
  description: string
  image: string
  author: string
  ingredients: Ingredient[]
  steps: string[]
}