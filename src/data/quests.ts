import type { Workout, FoodEntry, BodyEntry, Profile } from '../types'
import { toDateKey, workoutVolume, workoutSetCount } from '../utils/calc'

// ─── Tages-Quests ────────────────────────────────────────────────────────────
// Jeden Tag 3 Quests: 1× Training + 2× Lifestyle. Die Lifestyle-Quests sind
// bewusst auch an Ruhetagen schaffbar – so hält gesunde Erholung die Streak
// am Leben (Progression statt Bestrafung).

export interface QuestSnapshot {
  workouts: Workout[]
  waterLogs: Record<string, number>
  foodEntries: FoodEntry[]
  bodyEntries: BodyEntry[]
  profile: Profile
}

export interface QuestDef {
  id: string
  kind: 'training' | 'lifestyle'
  icon: string
  title: (p: Profile) => string
  target: (p: Profile) => number
  progress: (s: QuestSnapshot, dateKey: string) => number
  unit?: string
}

function todaysWorkouts(s: QuestSnapshot, dateKey: string): Workout[] {
  return s.workouts.filter((w) => toDateKey(w.startedAt) === dateKey)
}

export const QUEST_POOL: QuestDef[] = [
  // ─── Training ─────────────────────────────────────────────────────────────
  {
    id: 't-workout',
    kind: 'training',
    icon: '🏋️',
    title: () => 'Absolviere ein Workout',
    target: () => 1,
    progress: (s, d) => todaysWorkouts(s, d).length,
  },
  {
    id: 't-volume',
    kind: 'training',
    icon: '⚡',
    title: () => 'Bewege 3.000 kg Volumen',
    target: () => 3000,
    progress: (s, d) => todaysWorkouts(s, d).reduce((sum, w) => sum + workoutVolume(w), 0),
    unit: 'kg',
  },
  {
    id: 't-sets',
    kind: 'training',
    icon: '🔁',
    title: () => 'Schließe 12 Sätze ab',
    target: () => 12,
    progress: (s, d) => todaysWorkouts(s, d).reduce((sum, w) => sum + workoutSetCount(w), 0),
    unit: 'Sätze',
  },
  {
    id: 't-duration',
    kind: 'training',
    icon: '⏱️',
    title: () => 'Trainiere 20 Minuten',
    target: () => 20,
    progress: (s, d) =>
      Math.floor(
        todaysWorkouts(s, d).reduce((sum, w) => sum + ((w.endedAt ?? w.startedAt) - w.startedAt), 0) / 60000,
      ),
    unit: 'min',
  },
  // ─── Lifestyle ────────────────────────────────────────────────────────────
  {
    id: 'l-water',
    kind: 'lifestyle',
    icon: '💧',
    title: (p) => `Erreiche dein Wasserziel (${(p.waterTargetMl / 1000).toLocaleString('de-DE')} l)`,
    target: (p) => p.waterTargetMl,
    progress: (s, d) => s.waterLogs[d] ?? 0,
    unit: 'ml',
  },
  {
    id: 'l-water-1l',
    kind: 'lifestyle',
    icon: '🚰',
    title: () => 'Trinke mindestens 1 Liter Wasser',
    target: () => 1000,
    progress: (s, d) => s.waterLogs[d] ?? 0,
    unit: 'ml',
  },
  {
    id: 'l-protein',
    kind: 'lifestyle',
    icon: '🥩',
    title: (p) => `Erreiche dein Proteinziel (${p.proteinTarget} g)`,
    target: (p) => p.proteinTarget,
    progress: (s, d) =>
      Math.round(s.foodEntries.filter((e) => e.date === d).reduce((sum, e) => sum + e.protein, 0)),
    unit: 'g',
  },
  {
    id: 'l-food3',
    kind: 'lifestyle',
    icon: '🍽️',
    title: () => 'Logge 3 Mahlzeiten',
    target: () => 3,
    progress: (s, d) => s.foodEntries.filter((e) => e.date === d).length,
  },
  {
    id: 'l-weight',
    kind: 'lifestyle',
    icon: '⚖️',
    title: () => 'Trage deine Körperdaten ein',
    target: () => 1,
    progress: (s, d) => s.bodyEntries.filter((e) => e.date === d).length,
  },
]

/** Deterministische Tagesauswahl: 1 Training + 2 Lifestyle, gleiches Datum → gleiche Quests */
export function questsForDay(dateKey: string): QuestDef[] {
  let seed = 0
  for (const ch of dateKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const training = QUEST_POOL.filter((q) => q.kind === 'training')
  const lifestyle = QUEST_POOL.filter((q) => q.kind === 'lifestyle')
  const t = training[seed % training.length]
  const l1 = lifestyle[Math.floor(seed / 7) % lifestyle.length]
  let l2 = lifestyle[Math.floor(seed / 13) % lifestyle.length]
  if (l2.id === l1.id) l2 = lifestyle[(lifestyle.indexOf(l1) + 1) % lifestyle.length]
  // Wasserziel + 1-Liter gleichzeitig wäre doppelt – dann ersetzen
  if ((l1.id === 'l-water' && l2.id === 'l-water-1l') || (l1.id === 'l-water-1l' && l2.id === 'l-water')) {
    l2 = lifestyle.find((q) => q.id === 'l-food3')!
  }
  return [t, l1, l2]
}

export const QUEST_COIN_REWARD = 10
export const WORKOUT_COIN_REWARD = 25
export const WEEKLY_COIN_REWARD = 75
export const MONTHLY_COIN_REWARD = 150

/** Truhen-Belohnung: gewichtete Zufallsauswahl */
export function rollChest(): { coins: number; label: string } {
  const r = Math.random()
  if (r < 0.05) return { coins: 150, label: 'JACKPOT! 💎' }
  if (r < 0.2) return { coins: 80, label: 'Sehr selten! ✨' }
  if (r < 0.5) return { coins: 50, label: 'Selten!' }
  return { coins: 30, label: 'Gut gemacht!' }
}

// ─── Shop: Themes ────────────────────────────────────────────────────────────

export interface ThemeDef {
  id: string
  name: string
  accent: string
  onAccent: string
  price: number
}

export const THEMES: ThemeDef[] = [
  { id: 'volt', name: 'Volt', accent: '#C6FF3E', onAccent: '#0C0E04', price: 0 },
  { id: 'ocean', name: 'Ocean', accent: '#4FC3FF', onAccent: '#03131C', price: 200 },
  { id: 'inferno', name: 'Inferno', accent: '#FF6B4A', onAccent: '#1C0803', price: 200 },
  { id: 'royal', name: 'Royal', accent: '#B78AFF', onAccent: '#140A22', price: 200 },
  { id: 'rose', name: 'Rosé', accent: '#FF7AC2', onAccent: '#1E0512', price: 200 },
  { id: 'gold', name: 'Gold', accent: '#FFD34D', onAccent: '#1C1403', price: 350 },
]

export const FREEZE_PRICE = 80
export const MAX_FREEZES = 2
