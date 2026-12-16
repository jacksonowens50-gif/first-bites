import type { Allergen, Category, Food, MealIdea } from './types'
import fruits from './foods/fruits.json'
import vegetables from './foods/vegetables.json'
import grainsProteins from './foods/grains-proteins.json'
import dairySeafoodNuts from './foods/dairy-seafood-nuts.json'
import meals from './meals.json'

export const FOODS: Food[] = [
  ...(fruits as Food[]),
  ...(vegetables as Food[]),
  ...(grainsProteins as Food[]),
  ...(dairySeafoodNuts as Food[]),
].sort((a, b) => a.name.localeCompare(b.name))

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]))

export const MEALS: MealIdea[] = meals as MealIdea[]

export const CATEGORY_LABELS: Record<Category, string> = {
  fruit: 'Fruits',
  vegetable: 'Vegetables',
  grain: 'Grains',
  meat: 'Meat & poultry',
  'egg-soy': 'Egg & soy',
  legume: 'Beans & legumes',
  dairy: 'Dairy',
  seafood: 'Fish & shellfish',
  'nut-seed': 'Nuts & seeds',
  other: 'Other',
}

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  milk: 'Milk',
  egg: 'Egg',
  peanut: 'Peanut',
  'tree-nut': 'Tree nuts',
  wheat: 'Wheat',
  soy: 'Soy',
  fish: 'Fish',
  shellfish: 'Shellfish',
  sesame: 'Sesame',
}

export const ALLERGEN_EMOJI: Record<Allergen, string> = {
  milk: '🥛',
  egg: '🥚',
  peanut: '🥜',
  'tree-nut': '🌰',
  wheat: '🌾',
  soy: '🫛',
  fish: '🐟',
  shellfish: '🦐',
  sesame: '⚪',
}
