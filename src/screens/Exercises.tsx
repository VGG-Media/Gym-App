import { useMemo, useState } from 'react'
import { useStore, getAllExercises, exerciseHistory } from '../store/store'
import { MUSCLE_LABELS, EQUIPMENT_LABELS, DIFFICULTY_LABELS } from '../data/exercises'
import type { Exercise, MuscleGroup, Equipment } from '../types'
import { fmtNumber, fmtDateShort } from '../utils/calc'
import { Sheet, EmptyState } from '../components/ui'
import { LineChart } from '../components/charts'
import { ExerciseAvatar } from '../components/ExercisePicker'
import { IconSearch, IconPlus, IconTrophy, IconTrash } from '../components/icons'

const MUSCLE_FILTERS: (MuscleGroup | 'all')[] = [
  'all', 'chest', 'back', 'legs', 'glutes', 'shoulders', 'biceps', 'triceps', 'core', 'cardio', 'fullbody',
]

export default function Exercises() {
  const customExercises = useStore((s) => s.customExercises)
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const all = useMemo(() => getAllExercises(customExercises), [customExercises])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all
      .filter((e) => muscle === 'all' || e.muscle === muscle)
      .filter((e) => q === '' || e.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'))
  }, [all, query, muscle])

  const open = all.find((e) => e.id === openId) ?? null

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <h1>Übungen</h1>
          <p className="muted" style={{ marginTop: 2, fontSize: 13 }}>{all.length} Übungen in der Bibliothek</p>
        </div>
        <button className="icon-btn" onClick={() => setCreateOpen(true)} aria-label="Eigene Übung erstellen">
          <IconPlus size={19} />
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: 12 }}>
        <IconSearch size={17} style={{ position: 'absolute', left: 13, top: 13, color: 'var(--text-3)' }} />
        <input
          className="input"
          style={{ paddingLeft: 40 }}
          placeholder="Übung suchen…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="chip-row" style={{ marginBottom: 14 }}>
        {MUSCLE_FILTERS.map((m) => (
          <button key={m} className={`chip ${muscle === m ? 'active' : ''}`} onClick={() => setMuscle(m)}>
            {m === 'all' ? 'Alle' : MUSCLE_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="list">
        {filtered.map((e) => (
          <button key={e.id} className="list-row pressable" onClick={() => setOpenId(e.id)}>
            <ExerciseAvatar exercise={e} />
            <div className="grow">
              <div className="title">{e.name}</div>
              <div className="sub">
                {MUSCLE_LABELS[e.muscle]} · {EQUIPMENT_LABELS[e.equipment]} · {DIFFICULTY_LABELS[e.difficulty]}
              </div>
            </div>
            {e.isCustom && <span className="badge badge-muted">Eigene</span>}
          </button>
        ))}
        {filtered.length === 0 && (
          <EmptyState icon="🔍" headline="Nichts gefunden" text="Passe Suche oder Filter an – oder erstelle eine eigene Übung." />
        )}
      </div>

      <ExerciseDetailSheet exercise={open} onClose={() => setOpenId(null)} />
      <CreateExerciseSheet open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  )
}

// ─── Detail ─────────────────────────────────────────────────────────────────

function ExerciseDetailSheet({ exercise, onClose }: { exercise: Exercise | null; onClose: () => void }) {
  const workouts = useStore((s) => s.workouts)
  const prs = useStore((s) => s.prs)
  const deleteCustomExercise = useStore((s) => s.deleteCustomExercise)

  if (!exercise) return null
  const pr = prs[exercise.id]
  const history = exerciseHistory(workouts, exercise.id)
  const chartData = history.slice(-12).map((h) => ({ label: fmtDateShort(h.date), value: h.e1rm }))

  return (
    <Sheet open={!!exercise} onClose={onClose} title={exercise.name}>
      <div className="stack-lg">
        <div className="hstack wrap" style={{ gap: 6 }}>
          <span className="badge badge-accent">{MUSCLE_LABELS[exercise.muscle]}</span>
          {exercise.secondary?.map((m) => (
            <span key={m} className="badge badge-muted">{MUSCLE_LABELS[m]}</span>
          ))}
          <span className="badge badge-muted">{EQUIPMENT_LABELS[exercise.equipment]}</span>
          <span className="badge badge-muted">{DIFFICULTY_LABELS[exercise.difficulty]}</span>
        </div>

        {pr && (
          <div className="card" style={{ borderColor: 'var(--accent-border)', background: 'linear-gradient(140deg, rgba(198,255,62,0.08), var(--surface) 55%)' }}>
            <div className="hstack" style={{ gap: 10 }}>
              <IconTrophy size={22} style={{ color: 'var(--accent)' }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 17 }}>
                  {fmtNumber(pr.weight, 1)} kg × {pr.reps}
                </div>
                <div className="tiny">Bestwert · geschätztes 1RM: {fmtNumber(pr.e1rm)} kg</div>
              </div>
            </div>
          </div>
        )}

        {chartData.length >= 2 && (
          <div className="chart-card">
            <div className="chart-title">Geschätztes 1RM im Verlauf</div>
            <div className="chart-sub">kg, pro Workout</div>
            <LineChart data={chartData} unit="kg" height={150} />
          </div>
        )}

        <div>
          <h3 style={{ marginBottom: 8 }}>Ausführung</h3>
          <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7 }}>
            {exercise.instructions.map((t, i) => (
              <li key={i} style={{ fontSize: 13.5, color: 'var(--text-2)' }}>{t}</li>
            ))}
          </ol>
        </div>

        {exercise.tip && (
          <div className="card" style={{ padding: 13 }}>
            <p style={{ fontSize: 13.5, color: 'var(--accent)' }}>💡 Profi-Tipp</p>
            <p style={{ fontSize: 13.5, color: 'var(--text-2)', marginTop: 4 }}>{exercise.tip}</p>
          </div>
        )}

        {history.length > 0 && (
          <div>
            <h3 style={{ marginBottom: 8 }}>Verlauf ({history.length} Workouts)</h3>
            <div className="stack" style={{ gap: 6 }}>
              {history.slice(-6).reverse().map((h, i) => (
                <div key={i} className="row-between" style={{ fontSize: 13 }}>
                  <span className="muted">{fmtDateShort(h.date)}</span>
                  <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                    e1RM {fmtNumber(h.e1rm)} kg · Vol. {fmtNumber(h.volume)} kg
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {exercise.isCustom && (
          <button
            className="btn btn-danger btn-block"
            onClick={() => {
              deleteCustomExercise(exercise.id)
              onClose()
            }}
          >
            <IconTrash size={16} /> Übung löschen
          </button>
        )}
      </div>
    </Sheet>
  )
}

// ─── Eigene Übung ───────────────────────────────────────────────────────────

function CreateExerciseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addCustomExercise = useStore((s) => s.addCustomExercise)
  const [name, setName] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup>('chest')
  const [equipment, setEquipment] = useState<Equipment>('barbell')

  function save() {
    if (!name.trim()) return
    addCustomExercise({
      name: name.trim(),
      muscle,
      equipment,
      difficulty: 2,
      kind: muscle === 'cardio' ? 'cardio' : 'strength',
      instructions: ['Eigene Übung – führe sie so aus, wie du sie gelernt hast.'],
    })
    setName('')
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Eigene Übung">
      <div className="stack-lg">
        <div className="field">
          <label>Name</label>
          <input className="input" placeholder="z. B. Larsen Press" value={name} onChange={(e) => setName(e.target.value)} maxLength={48} />
        </div>
        <div className="field">
          <label>Muskelgruppe</label>
          <select className="select" value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleGroup)}>
            {Object.entries(MUSCLE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Equipment</label>
          <select className="select" value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
            {Object.entries(EQUIPMENT_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary btn-block" disabled={!name.trim()} onClick={save}>
          Übung speichern
        </button>
      </div>
    </Sheet>
  )
}
