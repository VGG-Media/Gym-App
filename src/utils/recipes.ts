import type { Goal, Recipe, RecipeCategory, RecipeIngredient } from '../types'
import { FOODS } from '../data/foods'
import { RECIPES } from '../data/recipes'
import { fmtNumber } from './calc'

export interface Nutrition {
  kcal: number
  protein: number
  carbs: number
  fat: number
  grams: number
}

const FOOD_MAP = new Map(FOODS.map((f) => [f.id, f]))

/** Nährwerte einer Zutatenliste (Summe), berechnet aus der Lebensmittel-Datenbank */
export function ingredientsNutrition(ingredients: RecipeIngredient[]): Nutrition {
  const out: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0, grams: 0 }
  for (const ing of ingredients) {
    if (!ing.food || !ing.g) continue
    const f = FOOD_MAP.get(ing.food)
    if (!f) continue
    const k = ing.g / 100
    out.kcal += f.kcal * k
    out.protein += f.protein * k
    out.carbs += f.carbs * k
    out.fat += f.fat * k
    out.grams += ing.g
  }
  return out
}

const cache = new Map<string, Nutrition>()

/** Nährwerte pro Portion */
export function recipeNutrition(recipe: Recipe): Nutrition {
  const hit = cache.get(recipe.id)
  if (hit) return hit
  const total = ingredientsNutrition(recipe.ingredients)
  const n = recipe.servings
  const per: Nutrition = {
    kcal: Math.round(total.kcal / n),
    protein: Math.round((total.protein / n) * 10) / 10,
    carbs: Math.round((total.carbs / n) * 10) / 10,
    fat: Math.round((total.fat / n) * 10) / 10,
    grams: Math.round(total.grams / n),
  }
  cache.set(recipe.id, per)
  return per
}

/** Nährwerte für n Portionen – fertig für einen Tagebuch-Eintrag */
export function scaledNutrition(per: Nutrition, portions: number): Nutrition {
  return {
    kcal: Math.round(per.kcal * portions),
    protein: Math.round(per.protein * portions * 10) / 10,
    carbs: Math.round(per.carbs * portions * 10) / 10,
    fat: Math.round(per.fat * portions * 10) / 10,
    grams: Math.round(per.grams * portions),
  }
}

// ─── Passt das Rezept zum Ziel? ──────────────────────────────────────────────
// Schwellen je Mahlzeit: Frühstück/Abendessen/Snack haben unterschiedliche
// Kalorienrahmen. „Protein-Dichte“ = Anteil der Kalorien aus Protein.

const KCAL_MIN: Record<RecipeCategory, number> = { breakfast: 350, dinner: 450, snack: 150 }
const KCAL_MAX_LOSE: Record<RecipeCategory, number> = { breakfast: 420, dinner: 520, snack: 220 }
const KCAL_MAX_FIT: Record<RecipeCategory, number> = { breakfast: 560, dinner: 680, snack: 340 }
const PROTEIN_MIN: Record<RecipeCategory, number> = { breakfast: 25, dinner: 30, snack: 12 }

export function proteinDensity(n: Nutrition): number {
  return n.kcal > 0 ? (n.protein * 4) / n.kcal : 0
}

export function fitsGoal(recipe: Recipe, goal: Goal): boolean {
  const n = recipeNutrition(recipe)
  const c = recipe.category
  switch (goal) {
    case 'muscle':
      return n.protein >= PROTEIN_MIN[c] && n.kcal >= KCAL_MIN[c]
    case 'strength':
      return n.protein >= PROTEIN_MIN[c] + 5
    case 'lose':
      return n.kcal <= KCAL_MAX_LOSE[c] && proteinDensity(n) >= 0.25
    case 'fit':
      return n.kcal <= KCAL_MAX_FIT[c] && proteinDensity(n) >= 0.2
  }
}

export const GOAL_FIT_TEXT: Record<Goal, string> = {
  muscle: 'Viel Protein & genug Energie für Muskelaufbau',
  strength: 'Extra viel Protein für deine Kraftziele',
  lose: 'Wenig Kalorien, viel Protein – hält satt im Defizit',
  fit: 'Ausgewogen und proteinreich',
}

/** Sortier-Score für „Für dich“: Zielfit > passt ins Restbudget > Protein-Dichte */
export function recipeScore(recipe: Recipe, goal: Goal, kcalLeft: number | null): number {
  const n = recipeNutrition(recipe)
  let s = 0
  if (fitsGoal(recipe, goal)) s += 100
  if (kcalLeft !== null && n.kcal <= kcalLeft) s += 40
  s += proteinDensity(n) * 50
  return s
}

/** Mahlzeit nach Uhrzeit: bis 11 Uhr Frühstück, ab 16 Uhr Abendessen, dazwischen Snack */
export function categoryByTime(date = new Date()): RecipeCategory {
  const h = date.getHours()
  if (h < 11) return 'breakfast'
  if (h >= 16) return 'dinner'
  return 'snack'
}

/** Deterministisches „Rezept des Tages“ – passend zu Ziel und Tageszeit */
export function recipeOfTheDay(dateKey: string, goal: Goal, category: RecipeCategory): Recipe {
  let seed = 0
  for (const ch of dateKey + category) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const inCat = RECIPES.filter((r) => r.category === category)
  const fitting = inCat.filter((r) => fitsGoal(r, goal))
  const pool = fitting.length > 0 ? fitting : inCat
  return pool[seed % pool.length]
}

// ─── Mengen-Anzeige ──────────────────────────────────────────────────────────

const FRACTIONS: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' }

export function fmtQty(q: number): string {
  const whole = Math.floor(q)
  const rest = Math.round((q - whole) * 100) / 100
  const frac = FRACTIONS[String(rest)]
  if (frac) return whole > 0 ? `${whole}${frac}` : frac
  return fmtNumber(q, 1)
}

/** Menge einer Zutat für `factor` × Rezept, z. B. „2 Stück“, „150 g“, „½ TL“ – oder '' */
export function fmtAmount(ing: RecipeIngredient, factor: number): string {
  if (ing.qty !== undefined) return `${fmtQty(ing.qty * factor)}${ing.unit ? ` ${ing.unit}` : ''}`
  if (ing.g !== undefined) {
    const g = ing.g * factor
    return `${fmtNumber(g >= 50 ? Math.round(g / 5) * 5 : Math.round(g))} g`
  }
  return ''
}
