import { useState } from 'react'
import { useStore } from '../store/store'
import type { Goal } from '../types'
import { bmr, ACTIVITY_FACTORS, goalCalorieAdjustment, macroTargets, GOAL_LABELS } from '../utils/calc'
import { IconBolt } from '../components/icons'

const GOALS: { id: Goal; emoji: string; title: string; sub: string }[] = [
  { id: 'muscle', emoji: '💪', title: 'Muskelaufbau', sub: 'Masse & Definition aufbauen' },
  { id: 'strength', emoji: '🏋️', title: 'Kraft steigern', sub: 'Stärker bei den Big Lifts' },
  { id: 'lose', emoji: '🔥', title: 'Abnehmen', sub: 'Fett verlieren, fit werden' },
  { id: 'fit', emoji: '⚡', title: 'Fit bleiben', sub: 'Gesundheit & Energie' },
]

export default function Onboarding() {
  const completeOnboarding = useStore((s) => s.completeOnboarding)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [gender, setGender] = useState<'m' | 'w' | 'd'>('m')
  const [birthYear, setBirthYear] = useState(1995)
  const [heightCm, setHeightCm] = useState(178)
  const [weightKg, setWeightKg] = useState(78)
  const [goal, setGoal] = useState<Goal>('muscle')
  const [weeklyGoal, setWeeklyGoal] = useState(3)
  const [activity, setActivity] = useState(1.375)

  function finish() {
    const age = new Date().getFullYear() - birthYear
    const calories = Math.round((bmr(gender, weightKg, heightCm, age) * activity + goalCalorieAdjustment(goal)) / 10) * 10
    const macros = macroTargets(calories, weightKg, goal)
    const addBodyEntry = useStore.getState().addBodyEntry
    completeOnboarding({
      name: name.trim(),
      gender,
      birthYear,
      heightCm,
      goal,
      weeklyGoal,
      calorieTarget: calories,
      proteinTarget: macros.protein,
      carbsTarget: macros.carbs,
      fatTarget: macros.fat,
      waterTargetMl: Math.round((weightKg * 35) / 250) * 250,
    })
    const today = new Date()
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    addBodyEntry({ date: key, weightKg })
  }

  return (
    <div className="onboard">
      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div className="logo-mark" style={{ fontSize: 20, marginBottom: 6 }}>
          IRON<span className="pulse">PULSE</span> <IconBolt size={20} style={{ color: 'var(--accent)' }} />
        </div>
        <p className="muted" style={{ marginBottom: 28 }}>Deine Premium Gym & Fitness App</p>

        {/* Fortschrittsbalken */}
        <div className="progress-track" style={{ marginBottom: 30 }}>
          <div className="progress-fill" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>

        {step === 0 && (
          <div className="stack-lg" style={{ flex: 1 }}>
            <div>
              <h1>Willkommen! 👋</h1>
              <p className="muted" style={{ marginTop: 6 }}>
                Lass uns dein Profil einrichten – dauert nur eine Minute.
              </p>
            </div>
            <div className="field">
              <label>Wie dürfen wir dich nennen?</label>
              <input
                className="input"
                placeholder="Dein Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
              />
            </div>
            <div className="field">
              <label>Geschlecht</label>
              <div className="segmented">
                {(
                  [
                    ['m', 'Männlich'],
                    ['w', 'Weiblich'],
                    ['d', 'Divers'],
                  ] as const
                ).map(([v, l]) => (
                  <button key={v} className={gender === v ? 'active' : ''} onClick={() => setGender(v)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Geburtsjahr</label>
                <input
                  className="input"
                  type="number"
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  min={1930}
                  max={new Date().getFullYear() - 10}
                />
              </div>
              <div className="field">
                <label>Größe (cm)</label>
                <input
                  className="input"
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  min={120}
                  max={230}
                />
              </div>
            </div>
            <div className="field">
              <label>Gewicht (kg)</label>
              <input
                className="input"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                min={30}
                max={300}
                step="0.1"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="stack-lg" style={{ flex: 1 }}>
            <div>
              <h1>Dein Ziel 🎯</h1>
              <p className="muted" style={{ marginTop: 6 }}>
                Danach richten wir Kalorien- und Makro-Empfehlungen aus.
              </p>
            </div>
            <div className="goal-grid">
              {GOALS.map((g) => (
                <button key={g.id} className={`goal-tile pressable ${goal === g.id ? 'active' : ''}`} onClick={() => setGoal(g.id)}>
                  <span className="emoji">{g.emoji}</span>
                  <span className="g-title">{g.title}</span>
                  <span className="tiny">{g.sub}</span>
                </button>
              ))}
            </div>
            <div className="field">
              <label>Wie oft willst du pro Woche trainieren?</label>
              <div className="segmented">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button key={n} className={weeklyGoal === n ? 'active' : ''} onClick={() => setWeeklyGoal(n)}>
                    {n}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="stack-lg" style={{ flex: 1 }}>
            <div>
              <h1>Dein Alltag 🏃</h1>
              <p className="muted" style={{ marginTop: 6 }}>
                Wie aktiv bist du außerhalb des Trainings?
              </p>
            </div>
            <div className="stack">
              {ACTIVITY_FACTORS.map((a) => (
                <button
                  key={a.factor}
                  className={`goal-tile pressable ${activity === a.factor ? 'active' : ''}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                  onClick={() => setActivity(a.factor)}
                >
                  <span className="g-title" style={{ flex: 1 }}>{a.label}</span>
                </button>
              ))}
            </div>
            <div className="card" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
                <strong style={{ color: 'var(--text)' }}>Ziel: {GOAL_LABELS[goal]}.</strong>{' '}
                Wir berechnen daraus dein Kalorienziel und deine Makros – alles später anpassbar.
              </p>
            </div>
          </div>
        )}

        <div className="hstack" style={{ marginTop: 26 }}>
          {step > 0 && (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              Zurück
            </button>
          )}
          <button
            className="btn btn-primary btn-block"
            disabled={step === 0 && name.trim().length === 0}
            onClick={() => (step < 2 ? setStep(step + 1) : finish())}
          >
            {step < 2 ? 'Weiter' : "Los geht's! 🚀"}
          </button>
        </div>
      </div>
    </div>
  )
}
