import { useMemo, useState } from 'react'
import { useStore, getAllExercises } from '../store/store'
import { MUSCLE_LABELS, EQUIPMENT_LABELS } from '../data/exercises'
import type { Exercise, MuscleGroup } from '../types'
import { Sheet } from './ui'
import { IconSearch } from './icons'

const MUSCLE_FILTERS: (MuscleGroup | 'all')[] = [
  'all', 'chest', 'back', 'legs', 'glutes', 'shoulders', 'biceps', 'triceps', 'core', 'cardio', 'fullbody',
]

export function muscleColor(m: MuscleGroup): string {
  return `var(--mg-${m})`
}

export function ExerciseAvatar({ exercise, size = 42 }: { exercise: Exercise; size?: number }) {
  const color = muscleColor(exercise.muscle)
  return (
    <div
      className="avatar-dot"
      style={{
        width: size,
        height: size,
        background: `color-mix(in srgb, ${color} 14%, transparent)`,
        color,
        fontSize: size * 0.34,
      }}
    >
      {exercise.name.slice(0, 2).toUpperCase()}
    </div>
  )
}

export default function ExercisePicker({
  open,
  onClose,
  onPick,
  excludeIds = [],
}: {
  open: boolean
  onClose: () => void
  onPick: (exerciseId: string) => void
  excludeIds?: string[]
}) {
  const customExercises = useStore((s) => s.customExercises)
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all')

  const all = useMemo(() => getAllExercises(customExercises), [customExercises])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all
      .filter((e) => !excludeIds.includes(e.id))
      .filter((e) => muscle === 'all' || e.muscle === muscle)
      .filter((e) => q === '' || e.name.toLowerCase().includes(q) || MUSCLE_LABELS[e.muscle].toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'))
  }, [all, query, muscle, excludeIds])

  return (
    <Sheet open={open} onClose={onClose} title="Übung hinzufügen">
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
      <div className="chip-row" style={{ marginBottom: 12 }}>
        {MUSCLE_FILTERS.map((m) => (
          <button key={m} className={`chip ${muscle === m ? 'active' : ''}`} onClick={() => setMuscle(m)}>
            {m === 'all' ? 'Alle' : MUSCLE_LABELS[m]}
          </button>
        ))}
      </div>
      <div className="list" style={{ paddingBottom: 8 }}>
        {filtered.map((e) => (
          <button
            key={e.id}
            className="list-row pressable"
            onClick={() => {
              onPick(e.id)
              onClose()
            }}
          >
            <ExerciseAvatar exercise={e} />
            <div className="grow">
              <div className="title">{e.name}</div>
              <div className="sub">
                {MUSCLE_LABELS[e.muscle]} · {EQUIPMENT_LABELS[e.equipment]}
              </div>
            </div>
            {e.isCustom && <span className="badge badge-muted">Eigene</span>}
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="muted" style={{ textAlign: 'center', padding: '24px 0' }}>
            Keine Übung gefunden.
          </p>
        )}
      </div>
    </Sheet>
  )
}
