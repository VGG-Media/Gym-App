// ─── Zentrale Typdefinitionen ────────────────────────────────────────────────

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'glutes'
  | 'cardio'
  | 'fullbody'

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'band'
  | 'cardio'
  | 'other'

export type Difficulty = 1 | 2 | 3

export type ExerciseKind = 'strength' | 'cardio' | 'time'

export interface Exercise {
  id: string
  name: string
  muscle: MuscleGroup
  secondary?: MuscleGroup[]
  equipment: Equipment
  difficulty: Difficulty
  kind: ExerciseKind
  instructions: string[]
  tip?: string
  isCustom?: boolean
}

// ─── Workout ────────────────────────────────────────────────────────────────

export interface WorkoutSet {
  id: string
  weight: number // kg (bei Cardio: km, bei time: 0)
  reps: number //   Wiederholungen (bei Cardio/time: Minuten)
  done: boolean
  isWarmup?: boolean
  isPR?: boolean
}

export interface WorkoutExercise {
  exerciseId: string
  sets: WorkoutSet[]
  notes?: string
  restSec: number
}

export interface Workout {
  id: string
  name: string
  startedAt: number
  endedAt?: number
  exercises: WorkoutExercise[]
  notes?: string
  planId?: string
  planDayIndex?: number
}

// ─── Trainingspläne ─────────────────────────────────────────────────────────

export interface PlanExercise {
  exerciseId: string
  sets: number
  reps: string // z.B. "8-12" oder "5"
  restSec: number
}

export interface PlanDay {
  name: string
  focus: string
  exercises: PlanExercise[]
}

export interface Plan {
  id: string
  name: string
  description: string
  level: 'Anfänger' | 'Fortgeschritten' | 'Profi'
  daysPerWeek: number
  goal: string
  color: string
  days: PlanDay[]
  isCustom?: boolean
}

// ─── Körper & Fortschritt ───────────────────────────────────────────────────

export interface BodyEntry {
  id: string
  date: string // YYYY-MM-DD
  weightKg?: number
  bodyFat?: number
  chest?: number
  waist?: number
  hips?: number
  biceps?: number
  thigh?: number
}

export interface PersonalRecord {
  exerciseId: string
  weight: number
  reps: number
  e1rm: number
  date: number
  workoutId: string
}

// ─── Ernährung ──────────────────────────────────────────────────────────────

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface FoodItem {
  id: string
  name: string
  kcal: number // pro 100 g
  protein: number
  carbs: number
  fat: number
  unit?: string
}

export interface FoodEntry {
  id: string
  date: string // YYYY-MM-DD
  meal: MealType
  name: string
  grams: number
  kcal: number
  protein: number
  carbs: number
  fat: number
}

// ─── Rezepte ────────────────────────────────────────────────────────────────

export type RecipeCategory = 'breakfast' | 'dinner' | 'snack'
export type RecipeEffort = 1 | 2 | 3 // einfach · mittel · aufwendiger
export type RecipeTag = 'veggie' | 'vegan' | 'mealprep' | 'nocook' | 'sweet' | 'lowcarb' | 'trend'

/** Zutat: Nährwerte über `food` (ID aus FOODS) × `g` Gramm.
 *  `qty`/`unit` sind nur die Anzeige (z. B. „2 Eier“); ohne `g` = Gewürz/Kleinkram ohne Nährwerte. */
export interface RecipeIngredient {
  label: string
  food?: string
  g?: number
  qty?: number
  unit?: string
}

export interface Recipe {
  id: string
  title: string
  emoji: string
  category: RecipeCategory
  effort: RecipeEffort
  minutes: number // aktive + passive Zeit (ohne Ziehen/Kühlen über Nacht)
  waitNote?: string // z. B. „+ über Nacht im Kühlschrank“
  servings: number
  tags: RecipeTag[]
  source: string // Herkunft/Inspiration, z. B. „TikTok-Trend“
  intro: string
  ingredients: RecipeIngredient[]
  steps: string[]
  tip?: string
}

export type SnackMood = 'sweet' | 'savory' | 'onthego' | 'late' | 'training'

export interface QuickSnack {
  id: string
  name: string
  emoji: string
  moods: SnackMood[]
  ingredients: RecipeIngredient[]
  note: string
}

export interface ShoppingItem {
  id: string
  label: string
  qty?: number
  unit?: string
  done: boolean
  recipes: string[] // Rezepttitel, aus denen der Eintrag stammt
}

export interface CookedRecipe {
  recipeId: string
  date: string // YYYY-MM-DD
}

// ─── Gamification ───────────────────────────────────────────────────────────

export interface AchievementDef {
  id: string
  title: string
  description: string
  icon: string
  xp: number
  check: (stats: AchievementStats) => boolean
}

export interface AchievementStats {
  totalWorkouts: number
  totalVolume: number
  totalSets: number
  totalPRs: number
  streak: number
  bestStreak: number
  totalMinutes: number
  earlyBirdWorkouts: number
  nightOwlWorkouts: number
  waterDaysHit: number
  bodyEntries: number
  distinctExercises: number
  weekWorkouts: number
  perfectDays: number
  chestsOpened: number
  themesOwned: number
  recipesCooked: number
  distinctRecipes: number
}

// ─── Profil & Einstellungen ─────────────────────────────────────────────────

export type Goal = 'muscle' | 'strength' | 'lose' | 'fit'

export interface Profile {
  name: string
  gender: 'm' | 'w' | 'd'
  birthYear: number
  heightCm: number
  goal: Goal
  weeklyGoal: number // Ziel-Workouts pro Woche
  calorieTarget: number
  proteinTarget: number
  carbsTarget: number
  fatTarget: number
  waterTargetMl: number
  onboarded: boolean
}

export type Screen =
  | 'dashboard'
  | 'workout'
  | 'exercises'
  | 'progress'
  | 'nutrition'
  | 'more'
