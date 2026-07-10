import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { PLANS } from '../data/plans'
import { getExercise } from '../data/exercises'
import type { Plan, PlanExercise } from '../types'
import {
  fmtCompact, fmtDateShort, fmtDuration, toDateKey, workoutVolume, todayKey, lastNDays,
} from '../utils/calc'
import { Sheet, Segmented, EmptyState } from '../components/ui'
import ExercisePicker from '../components/ExercisePicker'
import {
  IconPlus, IconChevronRight, IconDumbbell, IconRepeat, IconTrash, IconClock, IconX, IconCalendar,
} from '../components/icons'

type Tab = 'plans' | 'history'

export default function WorkoutScreen() {
  const [tab, setTab] = useState<Tab>('plans')
  return (
    <div className="screen">
      <div className="topbar">
        <h1>Training</h1>
      </div>
      <Segmented<Tab>
        options={[
          { value: 'plans', label: 'Trainingspläne' },
          { value: 'history', label: 'Verlauf' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <div style={{ marginTop: 16 }}>{tab === 'plans' ? <PlansTab /> : <HistoryTab />}</div>
    </div>
  )
}

// ─── Pläne ──────────────────────────────────────────────────────────────────

function PlansTab() {
  const startEmptyWorkout = useStore((s) => s.startEmptyWorkout)
  const customPlans = useStore((s) => s.customPlans)
  const deleteCustomPlan = useStore((s) => s.deleteCustomPlan)
  const [openPlan, setOpenPlan] = useState<Plan | null>(null)
  const [builderOpen, setBuilderOpen] = useState(false)

  const allPlans = [...customPlans, ...PLANS]

  return (
    <>
      <button className="btn btn-primary btn-block" onClick={() => startEmptyWorkout()}>
        <IconPlus size={18} strokeWidth={2.6} /> Freies Workout starten
      </button>
      <button className="btn btn-secondary btn-block" style={{ marginTop: 8 }} onClick={() => setBuilderOpen(true)}>
        Eigenen Plan erstellen
      </button>

      <div className="section-title">
        <h2>Pläne</h2>
      </div>
      <div className="list">
        {allPlans.map((p) => (
          <button key={p.id} className="list-row pressable" onClick={() => setOpenPlan(p)}>
            <div
              className="avatar-dot"
              style={{ background: `color-mix(in srgb, ${p.color} 14%, transparent)`, color: p.color }}
            >
              <IconDumbbell size={19} />
            </div>
            <div className="grow">
              <div className="title">{p.name}</div>
              <div className="sub">
                {p.level} · {p.daysPerWeek}×/Woche · {p.goal}
              </div>
            </div>
            {p.isCustom && <span className="badge badge-muted">Eigener</span>}
            <IconChevronRight size={16} style={{ color: 'var(--text-3)' }} />
          </button>
        ))}
      </div>

      {/* Plan-Detail */}
      <PlanDetailSheet plan={openPlan} onClose={() => setOpenPlan(null)} onDelete={(id) => {
        deleteCustomPlan(id)
        setOpenPlan(null)
      }} />

      <PlanBuilderSheet open={builderOpen} onClose={() => setBuilderOpen(false)} />
    </>
  )
}

function PlanDetailSheet({ plan, onClose, onDelete }: { plan: Plan | null; onClose: () => void; onDelete: (id: string) => void }) {
  const startPlanWorkout = useStore((s) => s.startPlanWorkout)
  const customExercises = useStore((s) => s.customExercises)
  if (!plan) return null
  return (
    <Sheet open={!!plan} onClose={onClose} title={plan.name}>
      <p className="muted" style={{ marginBottom: 6 }}>{plan.description}</p>
      <div className="hstack wrap" style={{ gap: 6, marginBottom: 16 }}>
        <span className="badge badge-accent">{plan.level}</span>
        <span className="badge badge-muted">{plan.daysPerWeek}× pro Woche</span>
        <span className="badge badge-muted">{plan.goal}</span>
      </div>
      <div className="stack-lg">
        {plan.days.map((day, di) => (
          <div key={di} className="card">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <div>
                <h3>{day.name}</h3>
                <span className="tiny">{day.focus} · {day.exercises.length} Übungen</span>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => startPlanWorkout(plan, di)}>
                Starten
              </button>
            </div>
            <div className="stack" style={{ gap: 6 }}>
              {day.exercises.map((pe, i) => {
                const e = getExercise(pe.exerciseId, customExercises)
                return (
                  <div key={i} className="row-between" style={{ fontSize: 13 }}>
                    <span style={{ color: 'var(--text-2)' }}>{e?.name ?? pe.exerciseId}</span>
                    <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                      {pe.sets} × {pe.reps}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        {plan.isCustom && (
          <button className="btn btn-danger btn-block" onClick={() => onDelete(plan.id)}>
            <IconTrash size={16} /> Plan löschen
          </button>
        )}
      </div>
    </Sheet>
  )
}

// ─── Plan-Builder ───────────────────────────────────────────────────────────

function PlanBuilderSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addCustomPlan = useStore((s) => s.addCustomPlan)
  const customExercises = useStore((s) => s.customExercises)
  const [name, setName] = useState('')
  const [dayName, setDayName] = useState('Tag 1')
  const [exercises, setExercises] = useState<PlanExercise[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)

  function reset() {
    setName('')
    setDayName('Tag 1')
    setExercises([])
  }

  function save() {
    if (!name.trim() || exercises.length === 0) return
    addCustomPlan({
      name: name.trim(),
      description: 'Eigener Trainingsplan',
      level: 'Fortgeschritten',
      daysPerWeek: 1,
      goal: 'Individuell',
      color: '#C6FF3E',
      days: [{ name: dayName.trim() || 'Tag 1', focus: 'Individuell', exercises }],
    })
    reset()
    onClose()
  }

  return (
    <>
      <Sheet open={open} onClose={onClose} title="Eigener Plan">
        <div className="stack-lg">
          <div className="field">
            <label>Plan-Name</label>
            <input className="input" placeholder="z. B. Mein Push-Tag" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
          </div>
          <div className="field">
            <label>Trainingstag-Name</label>
            <input className="input" value={dayName} onChange={(e) => setDayName(e.target.value)} maxLength={40} />
          </div>

          <div>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <h3>Übungen ({exercises.length})</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setPickerOpen(true)}>
                <IconPlus size={14} /> Übung
              </button>
            </div>
            <div className="stack" style={{ gap: 8 }}>
              {exercises.map((pe, i) => {
                const e = getExercise(pe.exerciseId, customExercises)
                return (
                  <div key={i} className="card" style={{ padding: 12 }}>
                    <div className="row-between" style={{ marginBottom: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>{e?.name}</span>
                      <button
                        className="icon-btn"
                        style={{ width: 30, height: 30 }}
                        onClick={() => setExercises(exercises.filter((_, j) => j !== i))}
                      >
                        <IconX size={14} />
                      </button>
                    </div>
                    <div className="grid-3">
                      <div className="field">
                        <label>Sätze</label>
                        <input
                          className="input"
                          type="number"
                          min={1}
                          max={10}
                          value={pe.sets}
                          onChange={(ev) =>
                            setExercises(exercises.map((x, j) => (j === i ? { ...x, sets: Number(ev.target.value) } : x)))
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Wdh.</label>
                        <input
                          className="input"
                          value={pe.reps}
                          onChange={(ev) =>
                            setExercises(exercises.map((x, j) => (j === i ? { ...x, reps: ev.target.value } : x)))
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Pause (s)</label>
                        <input
                          className="input"
                          type="number"
                          min={0}
                          step={15}
                          value={pe.restSec}
                          onChange={(ev) =>
                            setExercises(exercises.map((x, j) => (j === i ? { ...x, restSec: Number(ev.target.value) } : x)))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
              {exercises.length === 0 && (
                <p className="muted" style={{ textAlign: 'center', padding: '14px 0' }}>
                  Noch keine Übungen – füge welche hinzu.
                </p>
              )}
            </div>
          </div>

          <button className="btn btn-primary btn-block" disabled={!name.trim() || exercises.length === 0} onClick={save}>
            Plan speichern
          </button>
        </div>
      </Sheet>
      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(id) => setExercises([...exercises, { exerciseId: id, sets: 3, reps: '8-12', restSec: 90 }])}
        excludeIds={exercises.map((e) => e.exerciseId)}
      />
    </>
  )
}

// ─── Verlauf ────────────────────────────────────────────────────────────────

function HistoryTab() {
  const workouts = useStore((s) => s.workouts)
  const repeatWorkout = useStore((s) => s.repeatWorkout)
  const deleteWorkout = useStore((s) => s.deleteWorkout)
  const customExercises = useStore((s) => s.customExercises)
  const [openId, setOpenId] = useState<string | null>(null)

  const sorted = useMemo(() => [...workouts].sort((a, b) => b.startedAt - a.startedAt), [workouts])
  const open = sorted.find((w) => w.id === openId) ?? null

  // Trainings-Heatmap: letzte 28 Tage
  const heat = useMemo(() => {
    const days = lastNDays(28)
    const activeSet = new Set(workouts.map((w) => toDateKey(w.startedAt)))
    return days.map((d) => ({ key: d, active: activeSet.has(d), today: d === todayKey() }))
  }, [workouts])

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon="🏋️"
        headline="Noch keine Workouts"
        text="Starte dein erstes Workout über die Trainingspläne oder als freies Training."
      />
    )
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="hstack" style={{ gap: 7, marginBottom: 10 }}>
          <IconCalendar size={15} style={{ color: 'var(--text-2)' }} />
          <h3>Letzte 4 Wochen</h3>
        </div>
        <div className="heat-grid">
          {heat.map((d) => (
            <div
              key={d.key}
              className={`heat-cell ${d.active ? 'active' : ''} ${d.today ? 'today' : ''}`}
              title={fmtDateShort(d.key)}
            >
              {Number(d.key.split('-')[2])}
            </div>
          ))}
        </div>
      </div>

      <div className="list">
        {sorted.map((w) => (
          <button key={w.id} className="list-row pressable" onClick={() => setOpenId(w.id)}>
            <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <IconDumbbell size={19} />
            </div>
            <div className="grow">
              <div className="title">{w.name}</div>
              <div className="sub">
                {fmtDateShort(toDateKey(w.startedAt))} · {w.exercises.length} Übungen · {fmtCompact(workoutVolume(w))} kg
              </div>
            </div>
            <span className="tiny hstack" style={{ gap: 4 }}>
              <IconClock size={12} />
              {fmtDuration((w.endedAt ?? w.startedAt) - w.startedAt)}
            </span>
          </button>
        ))}
      </div>

      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.name}>
        {open && (
          <div className="stack-lg">
            <div className="hstack wrap" style={{ gap: 6 }}>
              <span className="badge badge-muted">{fmtDateShort(toDateKey(open.startedAt))}</span>
              <span className="badge badge-muted">{fmtDuration((open.endedAt ?? open.startedAt) - open.startedAt)}</span>
              <span className="badge badge-accent">{fmtCompact(workoutVolume(open))} kg Volumen</span>
            </div>
            <div className="stack">
              {open.exercises.map((we, i) => {
                const e = getExercise(we.exerciseId, customExercises)
                return (
                  <div key={i} className="card" style={{ padding: 13 }}>
                    <h3 style={{ marginBottom: 8 }}>{e?.name ?? we.exerciseId}</h3>
                    <div className="stack" style={{ gap: 4 }}>
                      {we.sets.map((s, j) => (
                        <div key={j} className="row-between" style={{ fontSize: 13 }}>
                          <span className="muted">Satz {j + 1}{s.isWarmup ? ' · Aufwärmen' : ''}</span>
                          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                            {s.weight > 0 ? `${s.weight} kg × ` : ''}{s.reps}
                            {s.isPR && ' 🏆'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="hstack">
              <button
                className="btn btn-secondary btn-block"
                onClick={() => {
                  repeatWorkout(open.id)
                  setOpenId(null)
                }}
              >
                <IconRepeat size={16} /> Wiederholen
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  deleteWorkout(open.id)
                  setOpenId(null)
                }}
              >
                <IconTrash size={16} />
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </>
  )
}
