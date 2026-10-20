import { useMemo, useState } from 'react'
import { useStore, useStats } from '../store/store'
import { quoteOfTheDay } from '../data/quotes'
import { levelForXp } from '../data/achievements'
import { recipeOfTheDay, recipeNutrition, categoryByTime } from '../utils/recipes'
import { EFFORT_LABELS } from '../data/recipes'
import { QuestCard, CoinsPill, RewardsShopSheet } from '../components/Rewards'
import {
  greeting, fmtCompact, todayKey, lastNDays, fmtDateShort, toDateKey,
  workoutVolume, fmtDuration, fmtNumber,
} from '../utils/calc'
import { ProgressRing, StatTile } from '../components/ui'
import { BarChart, Sparkline } from '../components/charts'
import {
  IconFlame, IconSettings, IconTrophy, IconDumbbell, IconDrop,
  IconPlus, IconBolt, IconChevronRight, IconClock,
} from '../components/icons'

export default function Dashboard() {
  const profile = useStore((s) => s.profile)
  const workouts = useStore((s) => s.workouts)
  const waterLogs = useStore((s) => s.waterLogs)
  const addWater = useStore((s) => s.addWater)
  const setScreen = useStore((s) => s.setScreen)
  const startEmptyWorkout = useStore((s) => s.startEmptyWorkout)
  const xp = useStore((s) => s.xp)
  const freezes = useStore((s) => s.freezes)
  const openRecipe = useStore((s) => s.openRecipe)
  const stats = useStats()
  const [shopOpen, setShopOpen] = useState(false)

  const quote = useMemo(() => quoteOfTheDay(), [])
  const level = levelForXp(xp)
  const waterToday = waterLogs[todayKey()] ?? 0
  const tipCategory = categoryByTime()
  const recipeTip = recipeOfTheDay(todayKey(), profile.goal, tipCategory)
  const recipeTipN = recipeNutrition(recipeTip)

  // Aktivität der letzten 7 Tage (Volumen pro Tag)
  const weekData = useMemo(() => {
    const days = lastNDays(7)
    return days.map((d) => {
      const vol = workouts
        .filter((w) => toDateKey(w.startedAt) === d)
        .reduce((s, w) => s + workoutVolume(w), 0)
      const [, , day] = d.split('-')
      const weekday = new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short' })
      return { label: `${weekday} ${Number(day)}.`, value: Math.round(vol) }
    })
  }, [workouts])

  // Gewichtsverlauf für Sparkline
  const bodyEntries = useStore((s) => s.bodyEntries)
  const weightSpark = bodyEntries.filter((e) => e.weightKg).slice(-10).map((e) => e.weightKg!)
  const lastWeight = weightSpark[weightSpark.length - 1]

  const recent = [...workouts].sort((a, b) => b.startedAt - a.startedAt).slice(0, 3)
  const weekProgress = profile.weeklyGoal > 0 ? stats.weekWorkouts / profile.weeklyGoal : 0

  return (
    <div className="screen">
      {/* Topbar */}
      <div className="topbar">
        <div className="title-block">
          <div className="eyebrow">
            {new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <h1 style={{ marginTop: 2 }}>{greeting(profile.name)}</h1>
        </div>
        <div className="hstack" style={{ gap: 7 }}>
          <CoinsPill onClick={() => setShopOpen(true)} />
          <div
            className="badge badge-accent tour-streak"
            style={{ padding: '8px 12px', fontSize: 13, gap: 5 }}
            title={freezes > 0 ? `Aktuelle Streak · ${freezes}× Streak-Schutz aktiv` : 'Aktuelle Streak'}
          >
            <IconFlame size={15} />
            {stats.streak}
            {freezes > 0 && <span style={{ fontSize: 11 }}>·🛡️{freezes}</span>}
          </div>
          <button className="icon-btn" onClick={() => setScreen('more')} aria-label="Mehr & Einstellungen">
            <IconSettings size={19} />
          </button>
        </div>
      </div>

      {/* Tageszitat */}
      <div className="card-hero">
        <div className="eyebrow" style={{ color: 'var(--accent)', marginBottom: 8 }}>
          <IconBolt size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          Spruch des Tages
        </div>
        <p style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.45, letterSpacing: '-0.01em' }}>
          „{quote.text}“
        </p>
        {quote.author && (
          <p className="muted" style={{ marginTop: 8, fontSize: 12.5 }}>
            — {quote.author}
          </p>
        )}
      </div>

      {/* Tages-Quests */}
      <div style={{ marginTop: 12 }}>
        <QuestCard />
      </div>

      {/* Wochenziel */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-row">
          <ProgressRing size={92} stroke={9} progress={weekProgress}>
            <span style={{ fontSize: 21, fontWeight: 800 }}>
              {stats.weekWorkouts}
              <span style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 600 }}>/{profile.weeklyGoal}</span>
            </span>
            <span className="tiny">Workouts</span>
          </ProgressRing>
          <div style={{ flex: 1 }}>
            <h3>Dein Wochenziel</h3>
            <p className="muted" style={{ marginTop: 3, fontSize: 12.5 }}>
              {stats.weekWorkouts >= profile.weeklyGoal
                ? 'Ziel erreicht – stark! 💥'
                : `Noch ${profile.weeklyGoal - stats.weekWorkouts} Workout${profile.weeklyGoal - stats.weekWorkouts === 1 ? '' : 's'} bis zum Wochenziel.`}
            </p>
            <div className="hstack" style={{ marginTop: 10, gap: 6 }}>
              <span className="badge badge-muted">
                Level {level.current.level} · {level.current.title}
              </span>
              <span className="badge badge-accent">{fmtNumber(xp)} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Schnellstart */}
      <button className="btn btn-primary btn-block tour-start-workout" style={{ marginTop: 12 }} onClick={() => startEmptyWorkout()}>
        <IconPlus size={18} strokeWidth={2.6} />
        Workout starten
      </button>

      {/* Rezept-Tipp passend zu Tageszeit & Ziel */}
      <button className="card pressable recipe-tip" onClick={() => openRecipe(recipeTip.id)}>
        <div className="recipe-emoji">{recipeTip.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow" style={{ color: 'var(--accent)' }}>
            Rezept-Tipp · {tipCategory === 'breakfast' ? 'Frühstück' : tipCategory === 'dinner' ? 'Abendessen' : 'Snack'}
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>{recipeTip.title}</div>
          <div className="tiny" style={{ marginTop: 2 }}>
            {recipeTip.minutes} Min · {EFFORT_LABELS[recipeTip.effort]} · {fmtNumber(recipeTipN.kcal)} kcal ·{' '}
            {fmtNumber(recipeTipN.protein)} g Protein
          </div>
        </div>
        <IconChevronRight size={16} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
      </button>

      {/* Statistiken */}
      <div className="section-title">
        <h2>Überblick</h2>
        <button className="link" onClick={() => setScreen('progress')}>
          Alles ansehen
        </button>
      </div>
      <div className="stat-grid">
        <StatTile
          label="Streak"
          value={String(stats.streak)}
          unit={stats.streak === 1 ? 'Tag' : 'Tage'}
          icon={<IconFlame size={13} style={{ color: 'var(--accent)' }} />}
          delta={{ text: `Rekord: ${stats.bestStreak} Tage`, dir: 'flat' }}
        />
        <StatTile
          label="Workouts gesamt"
          value={String(stats.totalWorkouts)}
          icon={<IconDumbbell size={13} style={{ color: 'var(--accent)' }} />}
          delta={{ text: `${stats.weekWorkouts} diese Woche`, dir: stats.weekWorkouts > 0 ? 'up' : 'flat' }}
        />
        <StatTile
          label="Volumen gesamt"
          value={fmtCompact(stats.totalVolume)}
          unit="kg"
          icon={<IconChartIcon />}
          delta={{ text: `${fmtNumber(stats.totalSets)} Sätze`, dir: 'flat' }}
        />
        <StatTile
          label="Rekorde"
          value={String(stats.prCount)}
          unit="PRs"
          icon={<IconTrophy size={13} style={{ color: 'var(--accent)' }} />}
          delta={
            lastWeight
              ? { text: `Gewicht: ${fmtNumber(lastWeight, 1)} kg`, dir: 'flat' }
              : { text: 'Übungen mit Bestwert', dir: 'flat' }
          }
        />
      </div>

      {/* Aktivitäts-Chart */}
      <div className="section-title">
        <h2>Deine Woche</h2>
      </div>
      <div className="chart-card">
        <div className="chart-title">Trainingsvolumen · letzte 7 Tage</div>
        <div className="chart-sub">kg (Gewicht × Wiederholungen)</div>
        <BarChart data={weekData} unit="kg" height={150} />
      </div>

      {/* Wasser */}
      <div className="section-title">
        <h2>Hydration</h2>
        <button className="link" onClick={() => setScreen('nutrition')}>
          Ernährung
        </button>
      </div>
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className="hstack" style={{ gap: 8 }}>
            <IconDrop size={17} style={{ color: 'var(--info)' }} />
            <span style={{ fontWeight: 700, fontSize: 14.5 }}>
              {fmtNumber(waterToday)} <span className="muted">/ {fmtNumber(profile.waterTargetMl)} ml</span>
            </span>
          </span>
          {waterToday >= profile.waterTargetMl && <span className="badge badge-success">Ziel erreicht ✓</span>}
        </div>
        <div className="progress-track" style={{ marginBottom: 12 }}>
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, (waterToday / profile.waterTargetMl) * 100)}%`, background: 'var(--info)' }}
          />
        </div>
        <div className="water-buttons">
          {[200, 300, 500].map((ml) => (
            <button key={ml} className="btn btn-secondary btn-sm" onClick={() => addWater(ml)}>
              +{ml} ml
            </button>
          ))}
        </div>
      </div>

      {/* Letzte Workouts */}
      {recent.length > 0 && (
        <>
          <div className="section-title">
            <h2>Letzte Workouts</h2>
            <button className="link" onClick={() => setScreen('workout')}>
              Verlauf
            </button>
          </div>
          <div className="list">
            {recent.map((w) => (
              <button key={w.id} className="list-row pressable" onClick={() => setScreen('workout')}>
                <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  <IconDumbbell size={19} />
                </div>
                <div className="grow">
                  <div className="title">{w.name}</div>
                  <div className="sub">
                    {fmtDateShort(toDateKey(w.startedAt))} · {w.exercises.length} Übungen ·{' '}
                    {fmtCompact(workoutVolume(w))} kg
                  </div>
                </div>
                <span className="tiny hstack" style={{ gap: 4 }}>
                  <IconClock size={12} />
                  {fmtDuration((w.endedAt ?? w.startedAt) - w.startedAt)}
                </span>
                <IconChevronRight size={16} style={{ color: 'var(--text-3)' }} />
              </button>
            ))}
          </div>
        </>
      )}

      <RewardsShopSheet open={shopOpen} onClose={() => setShopOpen(false)} />

      {/* Gewichts-Trend */}
      {weightSpark.length >= 2 && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row-between">
            <div>
              <div className="tiny" style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Körpergewicht
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>
                {fmtNumber(lastWeight!, 1)} <small style={{ fontSize: 12, color: 'var(--text-2)' }}>kg</small>
              </div>
            </div>
            <Sparkline values={weightSpark} width={110} height={34} />
          </div>
        </div>
      )}
    </div>
  )
}

function IconChartIcon() {
  return (
    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2.4} strokeLinecap="round">
      <path d="M4 20V10M12 20V4M20 20v-7" />
    </svg>
  )
}
