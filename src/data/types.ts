// Shared types for the food guide and the user's log.

export const ALLERGENS = [
  'milk',
  'egg',
  'peanut',
  'tree-nut',
  'wheat',
  'soy',
  'fish',
  'shellfish',
  'sesame',
] as const
export type Allergen = (typeof ALLERGENS)[number]

export const CATEGORIES = [
  'fruit',
  'vegetable',
  'grain',
  'meat',
  'egg-soy',
  'legume',
  'dairy',
  'seafood',
  'nut-seed',
  'other',
] as const
export type Category = (typeof CATEGORIES)[number]

export type ChokingRisk = 'low' | 'moderate' | 'high'

/** Age bands used for serving guidance, in months ("from this age on"). */
export const SERVE_AGES = [6, 9, 12, 18, 24] as const
export type ServeAge = (typeof SERVE_AGES)[number]

export interface ServeStep {
  age: ServeAge
  how: string
}

export interface Food {
  id: string
  name: string
  emoji: string
  category: Category
  /** Earliest age (months) to offer this food. */
  minAgeMonths: 6 | 12
  allergens: Allergen[]
  ironRich: boolean
  chokingRisk: ChokingRisk
  summary: string
  serve: ServeStep[]
  choking: string
  allergyNotes?: string
  nutrition: string
  tips?: string[]
  pairsWith: string[]
  sources: SourceId[]
}

export interface MealIdea {
  id: string
  name: string
  emoji: string
  /** Earliest age (months) the meal as written suits. */
  minAgeMonths: 6 | 9 | 12 | 18
  /** Food ids from the guide; the meal "uses" these foods. */
  foods: string[]
  how: string
  sources?: SourceId[]
}

export type SourceId =
  | 'cdc-choking'
  | 'cdc-avoid'
  | 'cdc-solids'
  | 'cdc-iron'
  | 'aap-allergens'
  | 'aap-choking'
  | 'aap-blw'
  | 'aap-anaphylaxis'
  | 'aap-milk'
  | 'fda-fish'
  | 'fda-arsenic'
  | 'fda-allergen-faq'
  | 'ods-iron'
  | 'usda-temps'

export interface Source {
  id: SourceId
  org: string
  title: string
  url: string
  updated: string
}
