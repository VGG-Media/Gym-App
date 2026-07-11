import type { Workout, Goal } from '../types'

// ─── Formatierung ───────────────────────────────────────────────────────────

export function fmtNumber(n: number, digits = 0): string {
  return n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: 0 })
}

export function fmtCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio.`
  if (Math.abs(n) >= 10_000) return `${(n / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })}k`
  return fmtNumber(n)
}

export function fmtDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m} min`
  return `${h} h ${m} min`
}

export function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(sec).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`
}

export function fmtWeight(kg: number): string {
  return `${kg.toLocaleString('de-DE', { maximumFractionDigits: 1 })} kg`
}

// ─── Datum ──────────────────────────────────────────────────────────────────

export function toDateKey(d: Date | number): string {
  const date = typeof d === 'number' ? new Date(d) : d
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function addDays(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d + delta)
  return toDateKey(date)
}

export function fmtDateShort(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })
}

export function fmtDateLong(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

/** Monatsschlüssel, z. B. "2026-07" */
export function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function fmtMonth(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
}

/** Montag als Wochenstart */
export function weekStartKey(d = new Date()): string {
  const date = new Date(d)
  const day = (date.getDay() + 6) % 7 // 0 = Montag
  date.setDate(date.getDate() - day)
  return toDateKey(date)
}

export function lastNDays(n: number): string[] {
  const out: string[] = []
  const today = todayKey()
  for (let i = n - 1; i >= 0; i--) out.push(addDays(today, -i))
  return out
}

export function greeting(name: string): string {
  const h = new Date().getHours()
  const base = h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 14 ? 'Mahlzeit' : h < 18 ? 'Hey' : 'Guten Abend'
  return name ? `${base}, ${name}` : base
}

// ─── Training ───────────────────────────────────────────────────────────────

/** Geschätztes 1-Rep-Max nach Epley */
export function epley1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0
  if (reps === 1) return weight
  return weight * (1 + reps / 30)
}

export function workoutVolume(w: Workout): number {
  return w.exercises.reduce(
    (sum, we) => sum + we.sets.reduce((s, set) => s + (set.done && !set.isWarmup ? set.weight * set.reps : 0), 0),
    0,
  )
}

export function workoutSetCount(w: Workout): number {
  return w.exercises.reduce((sum, we) => sum + we.sets.filter((s) => s.done && !s.isWarmup).length, 0)
}

export function workoutDurationMs(w: Workout): number {
  return (w.endedAt ?? Date.now()) - w.startedAt
}

/** Streak = aufeinanderfolgende Tage mit Workout, heute oder gestern als Anker */
export function calcStreak(workoutDays: Set<string>): number {
  const today = todayKey()
  const yesterday = addDays(today, -1)
  let anchor: string
  if (workoutDays.has(today)) anchor = today
  else if (workoutDays.has(yesterday)) anchor = yesterday
  else return 0
  let streak = 0
  let cursor = anchor
  while (workoutDays.has(cursor)) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function calcBestStreak(workoutDays: Set<string>): number {
  if (workoutDays.size === 0) return 0
  const sorted = [...workoutDays].sort()
  let best = 1
  let run = 1
  for (let i = 1; i < sorted.length; i++) {
    if (addDays(sorted[i - 1], 1) === sorted[i]) {
      run++
      best = Math.max(best, run)
    } else {
      run = 1
    }
  }
  return best
}

// ─── Körper & Ernährung ─────────────────────────────────────────────────────

export function bmi(weightKg: number, heightCm: number): number {
  const h = heightCm / 100
  return weightKg / (h * h)
}

export function bmiCategory(v: number): { label: string; tone: 'ok' | 'warn' | 'bad' } {
  if (v < 18.5) return { label: 'Untergewicht', tone: 'warn' }
  if (v < 25) return { label: 'Normalgewicht', tone: 'ok' }
  if (v < 30) return { label: 'Übergewicht', tone: 'warn' }
  return { label: 'Adipositas', tone: 'bad' }
}

/** Mifflin-St-Jeor Grundumsatz */
export function bmr(gender: 'm' | 'w' | 'd', weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  if (gender === 'm') return base + 5
  if (gender === 'w') return base - 161
  return base - 78 // Mittelwert
}

export const ACTIVITY_FACTORS = [
  { factor: 1.2, label: 'Kaum aktiv (Bürojob, kein Sport)' },
  { factor: 1.375, label: 'Leicht aktiv (1–3× Sport/Woche)' },
  { factor: 1.55, label: 'Moderat aktiv (3–5× Sport/Woche)' },
  { factor: 1.725, label: 'Sehr aktiv (6–7× Sport/Woche)' },
  { factor: 1.9, label: 'Extrem aktiv (körperliche Arbeit + Sport)' },
]

export function goalCalorieAdjustment(goal: Goal): number {
  switch (goal) {
    case 'muscle': return 300
    case 'strength': return 200
    case 'lose': return -400
    case 'fit': return 0
  }
}

export const GOAL_LABELS: Record<Goal, string> = {
  muscle: 'Muskelaufbau',
  strength: 'Kraft steigern',
  lose: 'Abnehmen',
  fit: 'Fit bleiben',
}

/** Makro-Empfehlung aus Kalorienziel + Gewicht */
export function macroTargets(calories: number, weightKg: number, goal: Goal): { protein: number; carbs: number; fat: number } {
  const protein = Math.round(weightKg * (goal === 'lose' ? 2.2 : 1.8))
  const fat = Math.round((calories * 0.27) / 9)
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))
  return { protein, carbs, fat }
}

// ─── Scheiben-Rechner ───────────────────────────────────────────────────────

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25] as const

export function platesFor(targetKg: number, barKg: number): { plates: number[]; remainder: number } {
  const perSide = (targetKg - barKg) / 2
  if (perSide <= 0) return { plates: [], remainder: 0 }
  let rest = perSide
  const plates: number[] = []
  for (const p of PLATES) {
    while (rest >= p - 1e-9) {
      plates.push(p)
      rest -= p
    }
  }
  return { plates, remainder: Math.round(rest * 100) / 100 }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
