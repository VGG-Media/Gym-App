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
