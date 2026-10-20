import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Workout, WorkoutExercise, WorkoutSet, Exercise, Plan, BodyEntry,
  PersonalRecord, FoodEntry, Profile, Screen, AchievementStats,
  ShoppingItem, CookedRecipe,
} from '../types'
import { EXERCISES } from '../data/exercises'
import { ACHIEVEMENTS } from '../data/achievements'
import {
  questsForDay, rollChest, THEMES,
  QUEST_COIN_REWARD, WORKOUT_COIN_REWARD, WEEKLY_COIN_REWARD, MONTHLY_COIN_REWARD,
  FREEZE_PRICE, MAX_FREEZES,
} from '../data/quests'
import {
  uid, todayKey, toDateKey, epley1RM, workoutVolume, workoutSetCount,
  calcStreak, calcBestStreak, weekStartKey, addDays, monthKey,
} from '../utils/calc'

export interface WorkoutSummary {
  workout: Workout
  volume: number
  sets: number
  durationMs: number
  prs: { exerciseId: string; weight: number; reps: number }[]
  xpGained: number
  coinsGained: number
  newAchievements: string[]
}

export type ToastKind = 'achievement' | 'pr' | 'info' | 'quest' | 'coin'

interface AppState {
  // Navigation
  screen: Screen
  setScreen: (s: Screen) => void

  // Profil
  profile: Profile
  updateProfile: (p: Partial<Profile>) => void
  completeOnboarding: (p: Partial<Profile>) => void

  // Workouts
  workouts: Workout[]
  activeWorkout: Workout | null
  lastSummary: WorkoutSummary | null
  prs: Record<string, PersonalRecord>
  startEmptyWorkout: (name?: string) => void
  startPlanWorkout: (plan: Plan, dayIndex: number) => void
  repeatWorkout: (workoutId: string) => void
  addExerciseToActive: (exerciseId: string) => void
  removeExerciseFromActive: (exerciseId: string) => void
  addSet: (exerciseId: string) => void
  updateSet: (exerciseId: string, setId: string, patch: Partial<WorkoutSet>) => void
  toggleSetDone: (exerciseId: string, setId: string) => void
  removeSet: (exerciseId: string, setId: string) => void
  setExerciseRest: (exerciseId: string, restSec: number) => void
  finishWorkout: () => WorkoutSummary | null
  cancelWorkout: () => void
  deleteWorkout: (id: string) => void
  clearSummary: () => void

  // Rest-Timer (überlebt Reloads)
  restTimer: { endsAt: number; totalSec: number } | null
  startRest: (sec: number) => void
  stopRest: () => void
  adjustRest: (deltaSec: number) => void

  // Körperdaten
  bodyEntries: BodyEntry[]
  addBodyEntry: (e: Omit<BodyEntry, 'id'>) => void
  deleteBodyEntry: (id: string) => void

  // Ernährung
  foodEntries: FoodEntry[]
  addFoodEntry: (e: Omit<FoodEntry, 'id'>) => void
  deleteFoodEntry: (id: string) => void
  waterLogs: Record<string, number>
  addWater: (ml: number) => void

  // Rezepte
  nutritionView: 'diary' | 'recipes'
  setNutritionView: (v: 'diary' | 'recipes') => void
  recipeFocus: string | null // Rezept, das beim Öffnen des Rezepte-Bereichs angezeigt wird
  openRecipe: (id: string) => void
  clearRecipeFocus: () => void
  favoriteRecipes: string[]
  toggleFavoriteRecipe: (id: string) => void
  cookedRecipes: CookedRecipe[]
  logRecipe: (entry: Omit<FoodEntry, 'id'>, recipeId: string) => void
  shoppingList: ShoppingItem[]
  addToShoppingList: (items: { label: string; qty?: number; unit?: string }[], recipeTitle: string) => void
  toggleShoppingItem: (id: string) => void
  removeDoneShopping: () => void
  clearShoppingList: () => void

  // Eigene Übungen & Pläne
  customExercises: Exercise[]
  addCustomExercise: (e: Omit<Exercise, 'id' | 'isCustom'>) => void
  deleteCustomExercise: (id: string) => void
  customPlans: Plan[]
  addCustomPlan: (p: Omit<Plan, 'id' | 'isCustom'>) => void
  deleteCustomPlan: (id: string) => void

  // Gamification
  xp: number
  unlockedAchievements: Record<string, number> // id -> Zeitstempel
  toastQueue: { id: string; kind: ToastKind; title: string; subtitle?: string }[]
  pushToast: (t: { kind: ToastKind; title: string; subtitle?: string }) => void
  popToast: () => void

  // Belohnungssystem
  coins: number
  freezes: number // Streak-Schutz im Inventar
  freezeUsedDays: string[] // Tage, die durch Streak-Schutz gerettet wurden
  questDone: Record<string, string[]> // dateKey -> erledigte Quest-IDs
  chestOpened: Record<string, number> // dateKey -> gewonnene Coins
  weeklyClaimed: string[] // weekStartKeys mit kassierter Wochen-Challenge
  monthlyBadges: string[] // monthKeys mit Saison-Abzeichen
  ownedThemes: string[]
  activeTheme: string
  syncRewards: () => void
  openChest: () => { coins: number; label: string } | null
  buyFreeze: () => void
  buyTheme: (id: string) => void
  setTheme: (id: string) => void

  // Einstellungen
  soundOn: boolean
  setSoundOn: (v: boolean) => void

  // KI-Foto-Erkennung (BYOK – Schlüssel bleibt lokal auf dem Gerät)
  apiKey: string
  setApiKey: (k: string) => void
  scanModel: string
  setScanModel: (m: string) => void

  // App-Tour (Erklär-Funktion)
  tourStep: number | null // null = Tour läuft nicht
  tourSeen: boolean
  startTour: () => void
  setTourStep: (n: number) => void
  endTour: () => void

  // Daten
  resetAll: () => void
}

const defaultProfile: Profile = {
  name: '',
  gender: 'm',
  birthYear: 1995,
  heightCm: 178,
  goal: 'muscle',
  weeklyGoal: 3,
  calorieTarget: 2500,
  proteinTarget: 150,
  carbsTarget: 280,
  fatTarget: 75,
  waterTargetMl: 2500,
  onboarded: false,
}

function newSet(weight = 0, reps = 0): WorkoutSet {
  return { id: uid(), weight, reps, done: false }
}

/** Letzte verwendete Sätze einer Übung als Vorbelegung */
function lastSetsFor(workouts: Workout[], exerciseId: string): WorkoutSet[] | null {
  for (let i = workouts.length - 1; i >= 0; i--) {
    const we = workouts[i].exercises.find((e) => e.exerciseId === exerciseId)
    if (we && we.sets.length > 0) {
      return we.sets.map((s) => ({ ...s, id: uid(), done: false, isPR: false }))
    }
  }
  return null
}

type RewardInputs = Pick<
  AppState,
  | 'workouts' | 'prs' | 'waterLogs' | 'bodyEntries' | 'profile' | 'questDone' | 'chestOpened' | 'ownedThemes'
  | 'freezeUsedDays' | 'cookedRecipes'
>

/** Aktive Tage = Workout ODER ≥2 erledigte Tages-Quests ODER Streak-Schutz.
 *  So halten auch gesunde Ruhetage (Wasser, Ernährung, Tracking) die Streak. */
function activityDaySet(s: Pick<RewardInputs, 'workouts' | 'questDone' | 'freezeUsedDays'>): Set<string> {
  const days = new Set(s.workouts.map((w) => toDateKey(w.startedAt)))
  for (const [day, ids] of Object.entries(s.questDone)) {
    if (ids.length >= 2) days.add(day)
  }
  for (const day of s.freezeUsedDays) days.add(day)
  return days
}

function computeAchievementStats(state: RewardInputs): AchievementStats {
  const { workouts, prs, waterLogs, bodyEntries, profile, questDone, chestOpened, ownedThemes, cookedRecipes } = state
  const days = activityDaySet(state)
  const weekStart = weekStartKey()
  let totalVolume = 0
  let totalSets = 0
  let totalMinutes = 0
  let earlyBird = 0
  let nightOwl = 0
  let weekWorkouts = 0
  const distinct = new Set<string>()
  for (const w of workouts) {
    totalVolume += workoutVolume(w)
    totalSets += workoutSetCount(w)
    totalMinutes += Math.round(((w.endedAt ?? w.startedAt) - w.startedAt) / 60000)
    const h = new Date(w.startedAt).getHours()
    if (h < 8) earlyBird++
    if (h >= 21) nightOwl++
    if (toDateKey(w.startedAt) >= weekStart) weekWorkouts++
    for (const we of w.exercises) distinct.add(we.exerciseId)
  }
  const waterDaysHit = Object.entries(waterLogs).filter(([, ml]) => ml >= profile.waterTargetMl).length
  return {
    totalWorkouts: workouts.length,
    totalVolume,
    totalSets,
    totalPRs: Object.keys(prs).length,
    streak: calcStreak(days),
    bestStreak: calcBestStreak(days),
    totalMinutes,
    earlyBirdWorkouts: earlyBird,
    nightOwlWorkouts: nightOwl,
    waterDaysHit,
    bodyEntries: bodyEntries.length,
    distinctExercises: distinct.size,
    weekWorkouts,
    perfectDays: Object.values(questDone).filter((ids) => ids.length >= 3).length,
    chestsOpened: Object.keys(chestOpened).length,
    themesOwned: ownedThemes.filter((t) => t !== 'volt').length,
    recipesCooked: cookedRecipes.length,
    distinctRecipes: new Set(cookedRecipes.map((c) => c.recipeId)).size,
  }
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      screen: 'dashboard',
      setScreen: (s) => set({ screen: s }),

      profile: defaultProfile,
      updateProfile: (p) => set((st) => ({ profile: { ...st.profile, ...p } })),
      completeOnboarding: (p) => set((st) => ({ profile: { ...st.profile, ...p, onboarded: true } })),

      workouts: [],
      activeWorkout: null,
      lastSummary: null,
      prs: {},

      startEmptyWorkout: (name) =>
        set({
          activeWorkout: {
            id: uid(),
            name: name ?? 'Freies Training',
            startedAt: Date.now(),
            exercises: [],
          },
          restTimer: null,
        }),

      startPlanWorkout: (plan, dayIndex) => {
        const day = plan.days[dayIndex]
        if (!day) return
        const { workouts } = get()
        const exercises: WorkoutExercise[] = day.exercises.map((pe) => {
          const last = lastSetsFor(workouts, pe.exerciseId)
          const sets = last && last.length === pe.sets
            ? last
            : Array.from({ length: pe.sets }, (_, i) => {
                const base = last?.[Math.min(i, (last?.length ?? 1) - 1)]
                return newSet(base?.weight ?? 0, base?.reps ?? 0)
              })
          return { exerciseId: pe.exerciseId, sets, restSec: pe.restSec }
        })
        set({
          activeWorkout: {
            id: uid(),
            name: day.name,
            startedAt: Date.now(),
            exercises,
            planId: plan.id,
            planDayIndex: dayIndex,
          },
          restTimer: null,
        })
      },

      repeatWorkout: (workoutId) => {
        const w = get().workouts.find((x) => x.id === workoutId)
        if (!w) return
        set({
          activeWorkout: {
            id: uid(),
            name: w.name,
            startedAt: Date.now(),
            exercises: w.exercises.map((we) => ({
              ...we,
              sets: we.sets.map((s) => ({ ...s, id: uid(), done: false, isPR: false })),
            })),
            planId: w.planId,
            planDayIndex: w.planDayIndex,
          },
          restTimer: null,
        })
      },

      addExerciseToActive: (exerciseId) =>
        set((st) => {
          if (!st.activeWorkout) return st
          if (st.activeWorkout.exercises.some((e) => e.exerciseId === exerciseId)) return st
          const last = lastSetsFor(st.workouts, exerciseId)
          const sets = last ?? [newSet(), newSet(), newSet()]
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: [...st.activeWorkout.exercises, { exerciseId, sets, restSec: 90 }],
            },
          }
        }),

      removeExerciseFromActive: (exerciseId) =>
        set((st) => {
          if (!st.activeWorkout) return st
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: st.activeWorkout.exercises.filter((e) => e.exerciseId !== exerciseId),
            },
          }
        }),

      addSet: (exerciseId) =>
        set((st) => {
          if (!st.activeWorkout) return st
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: st.activeWorkout.exercises.map((e) => {
                if (e.exerciseId !== exerciseId) return e
                const prev = e.sets[e.sets.length - 1]
                return { ...e, sets: [...e.sets, newSet(prev?.weight ?? 0, prev?.reps ?? 0)] }
              }),
            },
          }
        }),

      updateSet: (exerciseId, setId, patch) =>
        set((st) => {
          if (!st.activeWorkout) return st
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: st.activeWorkout.exercises.map((e) =>
                e.exerciseId !== exerciseId
                  ? e
                  : { ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) },
              ),
            },
          }
        }),

      toggleSetDone: (exerciseId, setId) => {
        const st = get()
        if (!st.activeWorkout) return
        const we = st.activeWorkout.exercises.find((e) => e.exerciseId === exerciseId)
        const s = we?.sets.find((x) => x.id === setId)
        if (!we || !s) return
        const nowDone = !s.done
        let isPR = false
        if (nowDone && !s.isWarmup && s.weight > 0 && s.reps > 0) {
          const e1rm = epley1RM(s.weight, s.reps)
          const existing = st.prs[exerciseId]
          if (!existing || e1rm > existing.e1rm + 1e-9) {
            isPR = true
            st.pushToast({ kind: 'pr', title: 'Neuer Rekord!', subtitle: `${s.weight} kg × ${s.reps}` })
          }
        }
        st.updateSet(exerciseId, setId, { done: nowDone, isPR: nowDone ? isPR : false })
        if (nowDone) st.startRest(we.restSec)
        else st.stopRest()
      },

      removeSet: (exerciseId, setId) =>
        set((st) => {
          if (!st.activeWorkout) return st
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: st.activeWorkout.exercises.map((e) =>
                e.exerciseId !== exerciseId ? e : { ...e, sets: e.sets.filter((s) => s.id !== setId) },
              ),
            },
          }
        }),

      setExerciseRest: (exerciseId, restSec) =>
        set((st) => {
          if (!st.activeWorkout) return st
          return {
            activeWorkout: {
              ...st.activeWorkout,
              exercises: st.activeWorkout.exercises.map((e) =>
                e.exerciseId === exerciseId ? { ...e, restSec } : e,
              ),
            },
          }
        }),

      finishWorkout: () => {
        const st = get()
        const aw = st.activeWorkout
        if (!aw) return null
        const finished: Workout = { ...aw, endedAt: Date.now() }
        // Nur Übungen mit mindestens einem erledigten Satz zählen
        finished.exercises = finished.exercises
          .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
          .filter((e) => e.sets.length > 0)

        if (finished.exercises.length === 0) {
          set({ activeWorkout: null, restTimer: null })
          return null
        }

        // PRs ermitteln
        const newPrs: Record<string, PersonalRecord> = { ...st.prs }
        const prList: { exerciseId: string; weight: number; reps: number }[] = []
        for (const we of finished.exercises) {
          let best = newPrs[we.exerciseId]
          for (const s of we.sets) {
            if (s.isWarmup || s.weight <= 0 || s.reps <= 0) continue
            const e1rm = epley1RM(s.weight, s.reps)
            if (!best || e1rm > best.e1rm + 1e-9) {
              best = { exerciseId: we.exerciseId, weight: s.weight, reps: s.reps, e1rm, date: Date.now(), workoutId: finished.id }
            }
          }
          if (best && best !== newPrs[we.exerciseId]) {
            newPrs[we.exerciseId] = best
            prList.push({ exerciseId: we.exerciseId, weight: best.weight, reps: best.reps })
          }
        }

        const workouts = [...st.workouts, finished]
        let xpGained = 50 + prList.length * 25
        let coinsGained = WORKOUT_COIN_REWARD

        // Achievements prüfen
        const stats = computeAchievementStats({
          workouts, prs: newPrs, waterLogs: st.waterLogs, bodyEntries: st.bodyEntries, profile: st.profile,
          questDone: st.questDone, chestOpened: st.chestOpened, ownedThemes: st.ownedThemes, freezeUsedDays: st.freezeUsedDays,
          cookedRecipes: st.cookedRecipes,
        })
        const newAchievements: string[] = []
        const unlocked = { ...st.unlockedAchievements }
        for (const a of ACHIEVEMENTS) {
          if (!unlocked[a.id] && a.check(stats)) {
            unlocked[a.id] = Date.now()
            newAchievements.push(a.id)
            xpGained += a.xp
            coinsGained += Math.round(a.xp / 2)
          }
        }

        const summary: WorkoutSummary = {
          workout: finished,
          volume: workoutVolume(finished),
          sets: workoutSetCount(finished),
          durationMs: (finished.endedAt ?? Date.now()) - finished.startedAt,
          prs: prList,
          xpGained,
          coinsGained,
          newAchievements,
        }

        set({
          workouts,
          prs: newPrs,
          activeWorkout: null,
          restTimer: null,
          xp: st.xp + xpGained,
          coins: st.coins + coinsGained,
          unlockedAchievements: unlocked,
          lastSummary: summary,
        })
        // Quests, Wochen-Challenge & Saison-Abzeichen zentral nachziehen
        get().syncRewards()
        return summary
      },

      cancelWorkout: () => set({ activeWorkout: null, restTimer: null }),
      deleteWorkout: (id) => set((st) => ({ workouts: st.workouts.filter((w) => w.id !== id) })),
      clearSummary: () => set({ lastSummary: null }),

      restTimer: null,
      startRest: (sec) => {
        if (sec <= 0) return
        set({ restTimer: { endsAt: Date.now() + sec * 1000, totalSec: sec } })
      },
      stopRest: () => set({ restTimer: null }),
      adjustRest: (deltaSec) =>
        set((st) => {
          if (!st.restTimer) return st
          return {
            restTimer: {
              endsAt: st.restTimer.endsAt + deltaSec * 1000,
              totalSec: Math.max(1, st.restTimer.totalSec + deltaSec),
            },
          }
        }),

      bodyEntries: [],
      addBodyEntry: (e) => {
        set((st) => {
          const entry: BodyEntry = { ...e, id: uid() }
          const entries = [...st.bodyEntries.filter((x) => x.date !== e.date), entry].sort((a, b) =>
            a.date.localeCompare(b.date),
          )
          return { bodyEntries: entries }
        })
        get().syncRewards()
      },
      deleteBodyEntry: (id) => set((st) => ({ bodyEntries: st.bodyEntries.filter((e) => e.id !== id) })),

      foodEntries: [],
      addFoodEntry: (e) => {
        set((st) => ({ foodEntries: [...st.foodEntries, { ...e, id: uid() }] }))
        get().syncRewards()
      },
      deleteFoodEntry: (id) => set((st) => ({ foodEntries: st.foodEntries.filter((e) => e.id !== id) })),

      waterLogs: {},
      addWater: (ml) => {
        set((st) => {
          const key = todayKey()
          const next = Math.max(0, (st.waterLogs[key] ?? 0) + ml)
          return { waterLogs: { ...st.waterLogs, [key]: next } }
        })
        get().syncRewards()
      },

      nutritionView: 'diary',
      setNutritionView: (v) => set({ nutritionView: v }),
      recipeFocus: null,
      openRecipe: (id) => set({ screen: 'nutrition', nutritionView: 'recipes', recipeFocus: id }),
      clearRecipeFocus: () => set({ recipeFocus: null }),

      favoriteRecipes: [],
      toggleFavoriteRecipe: (id) =>
        set((st) => ({
          favoriteRecipes: st.favoriteRecipes.includes(id)
            ? st.favoriteRecipes.filter((x) => x !== id)
            : [...st.favoriteRecipes, id],
        })),

      cookedRecipes: [],
      logRecipe: (entry, recipeId) => {
        set((st) => ({
          foodEntries: [...st.foodEntries, { ...entry, id: uid() }],
          cookedRecipes: [...st.cookedRecipes, { recipeId, date: entry.date }],
        }))
        get().syncRewards()
      },

      shoppingList: [],
      addToShoppingList: (items, recipeTitle) =>
        set((st) => {
          const list = st.shoppingList.map((x) => ({ ...x }))
          for (const it of items) {
            // Gleiche Zutat + Einheit (noch nicht abgehakt) → Menge zusammenfassen
            const same = list.find(
              (x) => !x.done && x.label.toLowerCase() === it.label.toLowerCase() && (x.unit ?? '') === (it.unit ?? ''),
            )
            if (same) {
              if (same.qty !== undefined && it.qty !== undefined) same.qty = Math.round((same.qty + it.qty) * 100) / 100
              if (!same.recipes.includes(recipeTitle)) same.recipes = [...same.recipes, recipeTitle]
            } else {
              list.push({ id: uid(), label: it.label, qty: it.qty, unit: it.unit, done: false, recipes: [recipeTitle] })
            }
          }
          return { shoppingList: list }
        }),
      toggleShoppingItem: (id) =>
        set((st) => ({ shoppingList: st.shoppingList.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) })),
      removeDoneShopping: () => set((st) => ({ shoppingList: st.shoppingList.filter((x) => !x.done) })),
      clearShoppingList: () => set({ shoppingList: [] }),

      customExercises: [],
      addCustomExercise: (e) =>
        set((st) => ({ customExercises: [...st.customExercises, { ...e, id: `custom-${uid()}`, isCustom: true }] })),
      deleteCustomExercise: (id) =>
        set((st) => ({ customExercises: st.customExercises.filter((e) => e.id !== id) })),

      customPlans: [],
      addCustomPlan: (p) =>
        set((st) => ({ customPlans: [...st.customPlans, { ...p, id: `plan-${uid()}`, isCustom: true }] })),
      deleteCustomPlan: (id) => set((st) => ({ customPlans: st.customPlans.filter((p) => p.id !== id) })),

      xp: 0,
      unlockedAchievements: {},
      toastQueue: [],
      pushToast: (t) => set((st) => ({ toastQueue: [...st.toastQueue, { ...t, id: uid() }] })),
      popToast: () => set((st) => ({ toastQueue: st.toastQueue.slice(1) })),

      // ─── Belohnungssystem ───────────────────────────────────────────────
      coins: 0,
      freezes: 0,
      freezeUsedDays: [],
      questDone: {},
      chestOpened: {},
      weeklyClaimed: [],
      monthlyBadges: [],
      ownedThemes: ['volt'],
      activeTheme: 'volt',

      /** Zentrale Belohnungslogik: prüft Quests, Wochen-Challenge,
       *  Saison-Abzeichen, Streak-Schutz-Verbrauch und Achievements. */
      syncRewards: () => {
        const st = get()
        const today = todayKey()
        const snapshot = {
          workouts: st.workouts,
          waterLogs: st.waterLogs,
          foodEntries: st.foodEntries,
          bodyEntries: st.bodyEntries,
          profile: st.profile,
        }

        let coinsDelta = 0
        let xpDelta = 0
        const toasts: { kind: ToastKind; title: string; subtitle?: string }[] = []
        const patch: Partial<AppState> = {}

        // 1) Tages-Quests automatisch gutschreiben
        const quests = questsForDay(today)
        const doneToday = st.questDone[today] ?? []
        const newDone = [...doneToday]
        for (const q of quests) {
          if (!newDone.includes(q.id) && q.progress(snapshot, today) >= q.target(st.profile)) {
            newDone.push(q.id)
            coinsDelta += QUEST_COIN_REWARD
            toasts.push({ kind: 'quest', title: `Quest geschafft! ${q.icon}`, subtitle: `+${QUEST_COIN_REWARD} Coins` })
          }
        }
        const questDone = newDone.length !== doneToday.length ? { ...st.questDone, [today]: newDone } : st.questDone
        if (questDone !== st.questDone) patch.questDone = questDone

        // 2) Wochen-Challenge: Wochenziel erreicht → Bonus
        const ws = weekStartKey()
        const weekWorkouts = st.workouts.filter((w) => toDateKey(w.startedAt) >= ws).length
        let weeklyClaimed = st.weeklyClaimed
        if (weekWorkouts >= st.profile.weeklyGoal && !weeklyClaimed.includes(ws)) {
          weeklyClaimed = [...weeklyClaimed, ws]
          patch.weeklyClaimed = weeklyClaimed
          coinsDelta += WEEKLY_COIN_REWARD
          toasts.push({ kind: 'coin', title: 'Wochen-Challenge geschafft! 🏁', subtitle: `+${WEEKLY_COIN_REWARD} Coins` })
        }

        // 3) Saison-Abzeichen: Monatsziel (Wochenziel × 4)
        const mk = monthKey()
        const monthWorkouts = st.workouts.filter((w) => toDateKey(w.startedAt).slice(0, 7) === mk).length
        let monthlyBadges = st.monthlyBadges
        if (monthWorkouts >= st.profile.weeklyGoal * 4 && !monthlyBadges.includes(mk)) {
          monthlyBadges = [...monthlyBadges, mk]
          patch.monthlyBadges = monthlyBadges
          coinsDelta += MONTHLY_COIN_REWARD
          toasts.push({ kind: 'achievement', title: 'Saison-Abzeichen verdient! 🗓️', subtitle: `+${MONTHLY_COIN_REWARD} Coins` })
        }

        // 4) Streak-Schutz: Lücke bis gestern automatisch überbrücken,
        //    wenn genug Schutz-Items vorhanden sind und es eine Streak zu retten gibt
        let freezes = st.freezes
        let freezeUsedDays = st.freezeUsedDays
        const activity = activityDaySet({ workouts: st.workouts, questDone, freezeUsedDays })
        if (!activity.has(addDays(today, -1)) && freezes > 0) {
          const gap: string[] = []
          let cursor = addDays(today, -1)
          while (!activity.has(cursor) && gap.length <= MAX_FREEZES) {
            gap.push(cursor)
            cursor = addDays(cursor, -1)
          }
          if (gap.length > 0 && gap.length <= freezes && activity.has(cursor)) {
            freezes -= gap.length
            freezeUsedDays = [...freezeUsedDays, ...gap]
            patch.freezes = freezes
            patch.freezeUsedDays = freezeUsedDays
            toasts.push({
              kind: 'info',
              title: `Streak-Schutz eingesetzt 🛡️`,
              subtitle: `${gap.length} ${gap.length === 1 ? 'Tag' : 'Tage'} überbrückt – deine Streak lebt!`,
            })
          }
        }

        // 5) Achievements zentral prüfen
        const stats = computeAchievementStats({
          ...snapshot, prs: st.prs, questDone,
          chestOpened: st.chestOpened, ownedThemes: st.ownedThemes, freezeUsedDays, cookedRecipes: st.cookedRecipes,
        })
        const unlocked = { ...st.unlockedAchievements }
        let anyAchievement = false
        for (const a of ACHIEVEMENTS) {
          if (!unlocked[a.id] && a.check(stats)) {
            unlocked[a.id] = Date.now()
            anyAchievement = true
            xpDelta += a.xp
            coinsDelta += Math.round(a.xp / 2)
            toasts.push({ kind: 'achievement', title: a.title, subtitle: a.description })
          }
        }
        if (anyAchievement) patch.unlockedAchievements = unlocked

        if (coinsDelta > 0) patch.coins = st.coins + coinsDelta
        if (xpDelta > 0) patch.xp = st.xp + xpDelta
        if (Object.keys(patch).length > 0) set(patch)
        for (const t of toasts) get().pushToast(t)
      },

      openChest: () => {
        const st = get()
        const today = todayKey()
        const done = st.questDone[today] ?? []
        if (done.length < 3 || st.chestOpened[today] !== undefined) return null
        const roll = rollChest()
        set({
          chestOpened: { ...st.chestOpened, [today]: roll.coins },
          coins: st.coins + roll.coins,
        })
        get().pushToast({ kind: 'coin', title: `+${roll.coins} Coins – ${roll.label}`, subtitle: 'Belohnungs-Truhe geöffnet' })
        get().syncRewards() // Schatzjäger-Achievement
        return roll
      },

      buyFreeze: () => {
        const st = get()
        if (st.coins < FREEZE_PRICE || st.freezes >= MAX_FREEZES) return
        set({ coins: st.coins - FREEZE_PRICE, freezes: st.freezes + 1 })
        get().pushToast({ kind: 'info', title: 'Streak-Schutz gekauft 🛡️', subtitle: 'Wird automatisch eingesetzt, wenn du einen Tag verpasst.' })
      },

      buyTheme: (id) => {
        const st = get()
        const theme = THEMES.find((t) => t.id === id)
        if (!theme || st.ownedThemes.includes(id) || st.coins < theme.price) return
        set({ coins: st.coins - theme.price, ownedThemes: [...st.ownedThemes, id], activeTheme: id })
        get().pushToast({ kind: 'coin', title: `Theme „${theme.name}“ freigeschaltet 🎨` })
        get().syncRewards() // Stilbewusst-Achievement
      },

      setTheme: (id) => {
        const st = get()
        if (!st.ownedThemes.includes(id)) return
        set({ activeTheme: id })
      },

      soundOn: true,
      setSoundOn: (v) => set({ soundOn: v }),

      apiKey: '',
      setApiKey: (k) => set({ apiKey: k.trim() }),
      scanModel: 'claude-opus-4-8',
      setScanModel: (m) => set({ scanModel: m }),

      tourStep: null,
      tourSeen: false,
      startTour: () => set({ tourStep: 0, screen: 'dashboard', nutritionView: 'diary' }),
      setTourStep: (n) => set({ tourStep: n }),
      endTour: () => set({ tourStep: null, tourSeen: true }),

      resetAll: () =>
        set({
          profile: defaultProfile,
          workouts: [],
          activeWorkout: null,
          lastSummary: null,
          prs: {},
          bodyEntries: [],
          foodEntries: [],
          waterLogs: {},
          customExercises: [],
          customPlans: [],
          xp: 0,
          unlockedAchievements: {},
          toastQueue: [],
          restTimer: null,
          screen: 'dashboard',
          coins: 0,
          freezes: 0,
          freezeUsedDays: [],
          questDone: {},
          chestOpened: {},
          weeklyClaimed: [],
          monthlyBadges: [],
          ownedThemes: ['volt'],
          activeTheme: 'volt',
          favoriteRecipes: [],
          cookedRecipes: [],
          shoppingList: [],
          nutritionView: 'diary',
          recipeFocus: null,
        }),
    }),
    {
      name: 'ironpulse-v1',
      partialize: (st) => ({
        profile: st.profile,
        workouts: st.workouts,
        activeWorkout: st.activeWorkout,
        prs: st.prs,
        bodyEntries: st.bodyEntries,
        foodEntries: st.foodEntries,
        waterLogs: st.waterLogs,
        customExercises: st.customExercises,
        customPlans: st.customPlans,
        xp: st.xp,
        unlockedAchievements: st.unlockedAchievements,
        soundOn: st.soundOn,
        restTimer: st.restTimer,
        apiKey: st.apiKey,
        scanModel: st.scanModel,
        tourSeen: st.tourSeen,
        coins: st.coins,
        freezes: st.freezes,
        freezeUsedDays: st.freezeUsedDays,
        questDone: st.questDone,
        chestOpened: st.chestOpened,
        weeklyClaimed: st.weeklyClaimed,
        monthlyBadges: st.monthlyBadges,
        ownedThemes: st.ownedThemes,
        activeTheme: st.activeTheme,
        favoriteRecipes: st.favoriteRecipes,
        cookedRecipes: st.cookedRecipes,
        shoppingList: st.shoppingList,
      }),
    },
  ),
)

// ─── Abgeleitete Selektoren ─────────────────────────────────────────────────

export function useStats() {
  const workouts = useStore((s) => s.workouts)
  const prs = useStore((s) => s.prs)
  const questDone = useStore((s) => s.questDone)
  const freezeUsedDays = useStore((s) => s.freezeUsedDays)
  const days = activityDaySet({ workouts, questDone, freezeUsedDays })
  let totalVolume = 0
  let totalSets = 0
  let totalMs = 0
  for (const w of workouts) {
    totalVolume += workoutVolume(w)
    totalSets += workoutSetCount(w)
    totalMs += (w.endedAt ?? w.startedAt) - w.startedAt
  }
  const weekStart = weekStartKey()
  const weekWorkouts = workouts.filter((w) => toDateKey(w.startedAt) >= weekStart).length
  return {
    totalWorkouts: workouts.length,
    totalVolume,
    totalSets,
    totalMs,
    streak: calcStreak(days),
    bestStreak: calcBestStreak(days),
    weekWorkouts,
    prCount: Object.keys(prs).length,
  }
}

export function getAllExercises(custom: Exercise[]): Exercise[] {
  return [...EXERCISES, ...custom]
}

/** Verlauf des geschätzten 1RM einer Übung über alle Workouts */
export function exerciseHistory(workouts: Workout[], exerciseId: string): { date: string; e1rm: number; volume: number }[] {
  const out: { date: string; e1rm: number; volume: number }[] = []
  for (const w of workouts) {
    const we = w.exercises.find((e) => e.exerciseId === exerciseId)
    if (!we) continue
    let best = 0
    let vol = 0
    for (const s of we.sets) {
      if (!s.done || s.isWarmup) continue
      best = Math.max(best, epley1RM(s.weight, s.reps))
      vol += s.weight * s.reps
    }
    if (best > 0 || vol > 0) out.push({ date: toDateKey(w.startedAt), e1rm: Math.round(best * 10) / 10, volume: vol })
  }
  return out
}

/** Wochenvolumen der letzten n Wochen */
export function weeklyVolumes(workouts: Workout[], nWeeks: number): { label: string; value: number }[] {
  const out: { label: string; value: number }[] = []
  const now = new Date()
  for (let i = nWeeks - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i * 7)
    const start = weekStartKey(d)
    const end = addDays(start, 7)
    const vol = workouts
      .filter((w) => {
        const k = toDateKey(w.startedAt)
        return k >= start && k < end
      })
      .reduce((s, w) => s + workoutVolume(w), 0)
    const [, m, day] = start.split('-')
    out.push({ label: `${day}.${m}.`, value: Math.round(vol) })
  }
  return out
}
