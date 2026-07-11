import { useMemo, useState } from 'react'
import { useStore, useStats, weeklyVolumes } from '../store/store'
import { getExercise } from '../data/exercises'
import { ACHIEVEMENTS, levelForXp } from '../data/achievements'
import {
  fmtCompact, fmtNumber, fmtDuration, fmtDateShort, todayKey, bmi, bmiCategory,
  monthKey, fmtMonth, toDateKey,
} from '../utils/calc'
import { Segmented, StatTile, EmptyState, ProgressRing, Sheet } from '../components/ui'
import { LineChart, BarChart } from '../components/charts'
import { IconTrophy, IconFlame, IconClock, IconPlus, IconTrash, IconScale } from '../components/icons'

type Tab = 'stats' | 'body' | 'awards'

export default function Progress() {
  const [tab, setTab] = useState<Tab>('stats')
  return (
    <div className="screen">
      <div className="topbar">
        <h1>Fortschritt</h1>
      </div>
      <Segmented<Tab>
        options={[
          { value: 'stats', label: 'Statistik' },
          { value: 'body', label: 'Körper' },
          { value: 'awards', label: 'Erfolge' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <div style={{ marginTop: 16 }}>
        {tab === 'stats' && <StatsTab />}
        {tab === 'body' && <BodyTab />}
        {tab === 'awards' && <AwardsTab />}
      </div>
    </div>
  )
}

// ─── Statistik ──────────────────────────────────────────────────────────────

function StatsTab() {
  const workouts = useStore((s) => s.workouts)
  const prs = useStore((s) => s.prs)
  const customExercises = useStore((s) => s.customExercises)
  const stats = useStats()

  const volumeData = useMemo(() => weeklyVolumes(workouts, 8), [workouts])

  const prList = useMemo(
    () =>
      Object.values(prs)
        .sort((a, b) => b.date - a.date)
        .slice(0, 10),
    [prs],
  )

  if (workouts.length === 0) {
    return <EmptyState icon="📊" headline="Noch keine Daten" text="Absolviere dein erstes Workout, dann erscheinen hier deine Statistiken." />
  }

  return (
    <div className="stack-lg">
      <div className="stat-grid">
        <StatTile label="Workouts" value={String(stats.totalWorkouts)} icon={<IconFlame size={13} style={{ color: 'var(--accent)' }} />} />
        <StatTile label="Trainingszeit" value={fmtDuration(stats.totalMs)} icon={<IconClock size={13} style={{ color: 'var(--accent)' }} />} />
        <StatTile label="Volumen gesamt" value={fmtCompact(stats.totalVolume)} unit="kg" />
        <StatTile label="Sätze gesamt" value={fmtNumber(stats.totalSets)} />
      </div>

      <div className="chart-card">
        <div className="chart-title">Wochenvolumen · letzte 8 Wochen</div>
        <div className="chart-sub">kg pro Woche (Mo–So)</div>
        <BarChart data={volumeData} unit="kg" height={160} />
      </div>

      {prList.length > 0 && (
        <div>
          <div className="section-title" style={{ marginTop: 4 }}>
            <h2>Persönliche Rekorde</h2>
          </div>
          <div className="list">
            {prList.map((pr) => {
              const e = getExercise(pr.exerciseId, customExercises)
              return (
                <div key={pr.exerciseId} className="list-row">
                  <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    <IconTrophy size={18} />
                  </div>
                  <div className="grow">
                    <div className="title">{e?.name ?? pr.exerciseId}</div>
                    <div className="sub">{new Date(pr.date).toLocaleDateString('de-DE')} · e1RM {fmtNumber(pr.e1rm)} kg</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 14.5, fontVariantNumeric: 'tabular-nums' }}>
                    {fmtNumber(pr.weight, 1)} × {pr.reps}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Körper ─────────────────────────────────────────────────────────────────

function BodyTab() {
  const bodyEntries = useStore((s) => s.bodyEntries)
  const addBodyEntry = useStore((s) => s.addBodyEntry)
  const deleteBodyEntry = useStore((s) => s.deleteBodyEntry)
  const heightCm = useStore((s) => s.profile.heightCm)
  const [formOpen, setFormOpen] = useState(false)

  const weightData = bodyEntries
    .filter((e) => e.weightKg !== undefined)
    .map((e) => ({ label: fmtDateShort(e.date), value: e.weightKg! }))

  const latest = [...bodyEntries].reverse().find((e) => e.weightKg !== undefined)
  const currentBmi = latest?.weightKg ? bmi(latest.weightKg, heightCm) : null
  const bmiInfo = currentBmi ? bmiCategory(currentBmi) : null

  return (
    <div className="stack-lg">
      <button className="btn btn-primary btn-block" onClick={() => setFormOpen(true)}>
        <IconPlus size={17} /> Messung eintragen
      </button>

      {currentBmi && bmiInfo && (
        <div className="grid-2">
          <StatTile label="Gewicht" value={fmtNumber(latest!.weightKg!, 1)} unit="kg" icon={<IconScale size={13} style={{ color: 'var(--accent)' }} />} />
          <StatTile
            label="BMI"
            value={fmtNumber(currentBmi, 1)}
            delta={{ text: bmiInfo.label, dir: bmiInfo.tone === 'ok' ? 'up' : 'flat' }}
          />
        </div>
      )}

      {weightData.length >= 2 ? (
        <div className="chart-card">
          <div className="chart-title">Körpergewicht</div>
          <div className="chart-sub">kg im Verlauf</div>
          <LineChart data={weightData.slice(-16)} unit="kg" height={165} yFmt={(v) => fmtNumber(v, 1)} />
        </div>
      ) : (
        <EmptyState icon="⚖️" headline="Zu wenig Daten" text="Trage mindestens zwei Gewichtsmessungen ein, um deinen Verlauf zu sehen." />
      )}

      {bodyEntries.length > 0 && (
        <div>
          <div className="section-title" style={{ marginTop: 0 }}>
            <h2>Einträge</h2>
          </div>
          <div className="list">
            {[...bodyEntries].reverse().slice(0, 10).map((e) => (
              <div key={e.id} className="list-row">
                <div className="grow">
                  <div className="title">{fmtDateShort(e.date)}</div>
                  <div className="sub">
                    {[
                      e.weightKg !== undefined ? `${fmtNumber(e.weightKg, 1)} kg` : null,
                      e.bodyFat !== undefined ? `KFA ${fmtNumber(e.bodyFat, 1)} %` : null,
                      e.waist !== undefined ? `Taille ${fmtNumber(e.waist, 1)} cm` : null,
                      e.chest !== undefined ? `Brust ${fmtNumber(e.chest, 1)} cm` : null,
                      e.biceps !== undefined ? `Bizeps ${fmtNumber(e.biceps, 1)} cm` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Keine Werte'}
                  </div>
                </div>
                <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => deleteBodyEntry(e.id)} aria-label="Eintrag löschen">
                  <IconTrash size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <BodyFormSheet open={formOpen} onClose={() => setFormOpen(false)} onSave={(entry) => {
        addBodyEntry(entry)
        setFormOpen(false)
      }} />
    </div>
  )
}

function BodyFormSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean
  onClose: () => void
  onSave: (e: { date: string; weightKg?: number; bodyFat?: number; chest?: number; waist?: number; hips?: number; biceps?: number; thigh?: number }) => void
}) {
  const [date, setDate] = useState(todayKey())
  const [vals, setVals] = useState<Record<string, string>>({})

  const fields: { key: string; label: string }[] = [
    { key: 'weightKg', label: 'Gewicht (kg)' },
    { key: 'bodyFat', label: 'Körperfett (%)' },
    { key: 'chest', label: 'Brust (cm)' },
    { key: 'waist', label: 'Taille (cm)' },
    { key: 'hips', label: 'Hüfte (cm)' },
    { key: 'biceps', label: 'Bizeps (cm)' },
    { key: 'thigh', label: 'Oberschenkel (cm)' },
  ]

  function save() {
    const entry: Record<string, number | string | undefined> = { date }
    for (const f of fields) {
      const raw = vals[f.key]?.replace(',', '.')
      const n = raw ? Number(raw) : NaN
      if (!Number.isNaN(n) && raw !== '' && raw !== undefined) entry[f.key] = n
    }
    onSave(entry as Parameters<typeof onSave>[0])
    setVals({})
  }

  const hasValue = fields.some((f) => (vals[f.key] ?? '') !== '')

  return (
    <Sheet open={open} onClose={onClose} title="Messung eintragen">
      <div className="stack-lg">
        <div className="field">
          <label>Datum</label>
          <input className="input" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="grid-2">
          {fields.map((f) => (
            <div key={f.key} className="field">
              <label>{f.label}</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="–"
                value={vals[f.key] ?? ''}
                onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-block" disabled={!hasValue} onClick={save}>
          Speichern
        </button>
      </div>
    </Sheet>
  )
}

// ─── Erfolge ────────────────────────────────────────────────────────────────

function AwardsTab() {
  const xp = useStore((s) => s.xp)
  const unlocked = useStore((s) => s.unlockedAchievements)
  const monthlyBadges = useStore((s) => s.monthlyBadges)
  const workouts = useStore((s) => s.workouts)
  const weeklyGoal = useStore((s) => s.profile.weeklyGoal)
  const level = levelForXp(xp)
  const unlockedCount = Object.keys(unlocked).length

  const mk = monthKey()
  const monthWorkouts = workouts.filter((w) => toDateKey(w.startedAt).slice(0, 7) === mk).length
  const monthTarget = weeklyGoal * 4
  const currentEarned = monthlyBadges.includes(mk)

  return (
    <div className="stack-lg">
      <div className="card-hero">
        <div className="card-row">
          <ProgressRing size={104} stroke={10} progress={level.progress}>
            <span style={{ fontSize: 26, fontWeight: 800 }}>{level.current.level}</span>
            <span className="tiny">Level</span>
          </ProgressRing>
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ color: 'var(--accent)' }}>Dein Rang</div>
            <h2 style={{ marginTop: 3 }}>{level.current.title}</h2>
            <p className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
              {fmtNumber(xp)} XP
              {level.next
                ? ` · noch ${fmtNumber(level.next.minXp - xp)} XP bis „${level.next.title}“`
                : ' · Maximalrang erreicht!'}
            </p>
          </div>
        </div>
      </div>

      {/* Saison-Abzeichen: jeden Monat neu verdienbar (Wochenziel × 4 Workouts) */}
      <div>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <h2 style={{ fontSize: 17 }}>Saison-Abzeichen</h2>
          <span className="badge badge-warn">🗓️ {monthlyBadges.length}</span>
        </div>
        <div className="grid-3">
          {!currentEarned && (
            <div className="badge-month" style={{ borderColor: 'var(--border)', opacity: 0.85 }}>
              <span className="m-icon" style={{ filter: 'grayscale(1)', opacity: 0.5 }}>🏵️</span>
              <span className="m-name">{fmtMonth(mk)}</span>
              <span className="tiny">
                {monthWorkouts}/{monthTarget} Workouts
              </span>
            </div>
          )}
          {[...monthlyBadges].reverse().map((m) => (
            <div key={m} className="badge-month">
              <span className="m-icon">🏵️</span>
              <span className="m-name">{fmtMonth(m)}</span>
              <span className="tiny">Verdient ✓</span>
            </div>
          ))}
        </div>
        {monthlyBadges.length === 0 && (
          <p className="tiny" style={{ marginTop: 8 }}>
            Absolviere {monthTarget} Workouts in diesem Monat, um das Abzeichen „{fmtMonth(mk)}“ zu verdienen.
          </p>
        )}
      </div>

      <div className="row-between">
        <h2 style={{ fontSize: 17 }}>Erfolge</h2>
        <span className="badge badge-accent">
          {unlockedCount}/{ACHIEVEMENTS.length}
        </span>
      </div>

      <div className="achieve-grid">
        {ACHIEVEMENTS.map((a) => {
          const isUnlocked = !!unlocked[a.id]
          return (
            <div key={a.id} className={`achieve-tile ${isUnlocked ? 'unlocked' : ''}`} title={a.description}>
              <span className="icon">{a.icon}</span>
              <span className="name">{a.title}</span>
              <span className="tiny">{isUnlocked ? `+${a.xp} XP ✓` : a.description}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
