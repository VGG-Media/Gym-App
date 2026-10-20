import type { AchievementDef } from '../types'

export const ACHIEVEMENTS: AchievementDef[] = [
  // ─── Workouts ───────────────────────────────────────────────────────────
  { id: 'first-workout', title: 'Der erste Schritt', description: 'Absolviere dein erstes Workout', icon: '🎯', xp: 50, check: (s) => s.totalWorkouts >= 1 },
  { id: 'workouts-10', title: 'Dranbleiber', description: '10 Workouts absolviert', icon: '💪', xp: 100, check: (s) => s.totalWorkouts >= 10 },
  { id: 'workouts-25', title: 'Gym-Stammgast', description: '25 Workouts absolviert', icon: '🏋️', xp: 150, check: (s) => s.totalWorkouts >= 25 },
  { id: 'workouts-50', title: 'Halbe Hundert', description: '50 Workouts absolviert', icon: '🔥', xp: 250, check: (s) => s.totalWorkouts >= 50 },
  { id: 'workouts-100', title: 'Centurion', description: '100 Workouts absolviert', icon: '🏛️', xp: 500, check: (s) => s.totalWorkouts >= 100 },
  { id: 'workouts-250', title: 'Eisen-Legende', description: '250 Workouts absolviert', icon: '👑', xp: 1000, check: (s) => s.totalWorkouts >= 250 },

  // ─── Streaks ────────────────────────────────────────────────────────────
  { id: 'streak-3', title: 'Warmgelaufen', description: '3 Trainingstage in Folge', icon: '⚡', xp: 75, check: (s) => s.bestStreak >= 3 },
  { id: 'streak-7', title: 'Eine Woche Feuer', description: '7 Trainingstage in Folge', icon: '🔥', xp: 150, check: (s) => s.bestStreak >= 7 },
  { id: 'streak-14', title: 'Unaufhaltsam', description: '14 Trainingstage in Folge', icon: '🚀', xp: 300, check: (s) => s.bestStreak >= 14 },
  { id: 'streak-30', title: 'Maschine', description: '30 Trainingstage in Folge', icon: '🤖', xp: 600, check: (s) => s.bestStreak >= 30 },

  // ─── Volumen & Sätze ────────────────────────────────────────────────────
  { id: 'volume-10t', title: 'Tonnen-Schieber', description: '10.000 kg Gesamtvolumen bewegt', icon: '🏗️', xp: 100, check: (s) => s.totalVolume >= 10_000 },
  { id: 'volume-100t', title: 'Kran-Ersatz', description: '100.000 kg Gesamtvolumen bewegt', icon: '🦾', xp: 300, check: (s) => s.totalVolume >= 100_000 },
  { id: 'volume-1m', title: 'Millionär', description: '1.000.000 kg Gesamtvolumen bewegt', icon: '💎', xp: 1000, check: (s) => s.totalVolume >= 1_000_000 },
  { id: 'sets-100', title: 'Satz für Satz', description: '100 Sätze abgeschlossen', icon: '📈', xp: 100, check: (s) => s.totalSets >= 100 },
  { id: 'sets-1000', title: 'Volumen-Monster', description: '1.000 Sätze abgeschlossen', icon: '🦍', xp: 400, check: (s) => s.totalSets >= 1000 },

  // ─── PRs ────────────────────────────────────────────────────────────────
  { id: 'first-pr', title: 'Neue Bestmarke', description: 'Stelle deinen ersten persönlichen Rekord auf', icon: '🏆', xp: 75, check: (s) => s.totalPRs >= 1 },
  { id: 'pr-10', title: 'Rekordjäger', description: '10 persönliche Rekorde', icon: '🥇', xp: 200, check: (s) => s.totalPRs >= 10 },
  { id: 'pr-25', title: 'Grenzen sprengen', description: '25 persönliche Rekorde', icon: '💥', xp: 400, check: (s) => s.totalPRs >= 25 },

  // ─── Zeit & Vielfalt ────────────────────────────────────────────────────
  { id: 'hours-10', title: 'Zeit-Investor', description: '10 Stunden trainiert', icon: '⏱️', xp: 100, check: (s) => s.totalMinutes >= 600 },
  { id: 'hours-50', title: 'Gym-Bewohner', description: '50 Stunden trainiert', icon: '🏠', xp: 300, check: (s) => s.totalMinutes >= 3000 },
  { id: 'early-bird', title: 'Früher Vogel', description: '5 Workouts vor 8 Uhr gestartet', icon: '🌅', xp: 150, check: (s) => s.earlyBirdWorkouts >= 5 },
  { id: 'night-owl', title: 'Nachteule', description: '5 Workouts nach 21 Uhr gestartet', icon: '🦉', xp: 150, check: (s) => s.nightOwlWorkouts >= 5 },
  { id: 'explorer', title: 'Übungs-Entdecker', description: '25 verschiedene Übungen ausprobiert', icon: '🧭', xp: 150, check: (s) => s.distinctExercises >= 25 },
  { id: 'week-5', title: 'Wochen-Krieger', description: '5 Workouts in einer Woche', icon: '⚔️', xp: 200, check: (s) => s.weekWorkouts >= 5 },

  // ─── Lifestyle ──────────────────────────────────────────────────────────
  { id: 'hydrated-7', title: 'Wasserfall', description: 'Erreiche dein Wasserziel an 7 Tagen', icon: '💧', xp: 100, check: (s) => s.waterDaysHit >= 7 },
  { id: 'tracker', title: 'Daten-Fan', description: 'Trage 10× Körperdaten ein', icon: '📊', xp: 100, check: (s) => s.bodyEntries >= 10 },
  { id: 'first-recipe', title: 'Ab an den Herd', description: 'Koche dein erstes Rezept aus der App', icon: '👨‍🍳', xp: 50, check: (s) => s.recipesCooked >= 1 },
  { id: 'recipes-10', title: 'Küchenchef', description: 'Koche 10 verschiedene Rezepte', icon: '🍳', xp: 200, check: (s) => s.distinctRecipes >= 10 },

  // ─── Quests & Belohnungen ───────────────────────────────────────────────
  { id: 'perfect-day', title: 'Perfekter Tag', description: 'Schließe alle 3 Tages-Quests ab', icon: '🌟', xp: 75, check: (s) => s.perfectDays >= 1 },
  { id: 'perfect-7', title: 'Quest-Meister', description: '7 perfekte Quest-Tage', icon: '💫', xp: 200, check: (s) => s.perfectDays >= 7 },
  { id: 'chest-10', title: 'Schatzjäger', description: 'Öffne 10 Belohnungs-Truhen', icon: '🎁', xp: 150, check: (s) => s.chestsOpened >= 10 },
  { id: 'stylist', title: 'Stilbewusst', description: 'Schalte dein erstes Theme frei', icon: '🎨', xp: 100, check: (s) => s.themesOwned >= 1 },
]

// ─── Level-System ─────────────────────────────────────────────────────────
export interface LevelInfo {
  level: number
  title: string
  minXp: number
}

export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Rookie', minXp: 0 },
  { level: 2, title: 'Anwärter', minXp: 150 },
  { level: 3, title: 'Aufsteiger', minXp: 400 },
  { level: 4, title: 'Athlet', minXp: 800 },
  { level: 5, title: 'Krieger', minXp: 1400 },
  { level: 6, title: 'Veteran', minXp: 2200 },
  { level: 7, title: 'Elite', minXp: 3200 },
  { level: 8, title: 'Champion', minXp: 4500 },
  { level: 9, title: 'Titan', minXp: 6000 },
  { level: 10, title: 'Eisen-Legende', minXp: 8000 },
]

export function levelForXp(xp: number): { current: LevelInfo; next: LevelInfo | null; progress: number } {
  let current = LEVELS[0]
  for (const l of LEVELS) {
    if (xp >= l.minXp) current = l
  }
  const next = LEVELS.find((l) => l.minXp > xp) ?? null
  const progress = next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1
  return { current, next, progress: Math.min(1, Math.max(0, progress)) }
}
