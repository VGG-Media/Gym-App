import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { getExercise } from '../data/exercises'
import { ACHIEVEMENTS } from '../data/achievements'
import { fmtClock, fmtCompact, fmtNumber } from '../utils/calc'
import { IconTrophy, IconCheck } from '../components/icons'

/** Kleines Konfetti aus CSS-Partikeln – ohne Abhängigkeiten */
function Confetti() {
  const parts = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.7,
        duration: 2 + Math.random() * 1.6,
        color: ['#C6FF3E', '#4FA8FF', '#FFC24B', '#FF7AC2', '#4ADECB'][i % 5],
        size: 6 + Math.random() * 5,
        rot: Math.random() * 360,
      })),
    [],
  )
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 5 }}>
      {parts.map((p, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: -12,
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            borderRadius: 2,
            transform: `rotate(${p.rot}deg)`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s cubic-bezier(0.3,0.4,0.6,1) forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(540deg); opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}

export default function WorkoutSummaryScreen() {
  const summary = useStore((s) => s.lastSummary)
  const clearSummary = useStore((s) => s.clearSummary)
  const customExercises = useStore((s) => s.customExercises)
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4200)
    return () => clearTimeout(t)
  }, [])

  if (!summary) return null

  const newAchievs = ACHIEVEMENTS.filter((a) => summary.newAchievements.includes(a.id))

  return (
    <div className="screen" style={{ paddingBottom: 40 }}>
      {showConfetti && <Confetti />}

      <div style={{ textAlign: 'center', padding: '30px 0 24px' }}>
        <div
          style={{
            width: 76,
            height: 76,
            margin: '0 auto 16px',
            borderRadius: 26,
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--on-accent)',
            boxShadow: '0 10px 44px rgba(198,255,62,0.35)',
          }}
        >
          <IconCheck size={38} strokeWidth={3} />
        </div>
        <h1>Workout abgeschlossen!</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          {summary.workout.name} · +{fmtNumber(summary.xpGained)} XP · +{fmtNumber(summary.coinsGained)} 🪙
        </p>
      </div>

      <div className="stat-grid">
        <div className="stat-tile">
          <span className="label">Dauer</span>
          <span className="value">{fmtClock(Math.floor(summary.durationMs / 1000))}</span>
        </div>
        <div className="stat-tile">
          <span className="label">Volumen</span>
          <span className="value">
            {fmtCompact(summary.volume)}
            <small>kg</small>
          </span>
        </div>
        <div className="stat-tile">
          <span className="label">Sätze</span>
          <span className="value">{summary.sets}</span>
        </div>
        <div className="stat-tile">
          <span className="label">Übungen</span>
          <span className="value">{summary.workout.exercises.length}</span>
        </div>
      </div>

      {summary.prs.length > 0 && (
        <>
          <div className="section-title">
            <h2>Neue Rekorde 🎉</h2>
          </div>
          <div className="list">
            {summary.prs.map((pr) => {
              const e = getExercise(pr.exerciseId, customExercises)
              return (
                <div key={pr.exerciseId} className="list-row" style={{ borderColor: 'var(--accent-border)' }}>
                  <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    <IconTrophy size={19} />
                  </div>
                  <div className="grow">
                    <div className="title">{e?.name ?? pr.exerciseId}</div>
                    <div className="sub">Neuer Bestwert</div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 15 }}>
                    {fmtNumber(pr.weight, 1)} kg × {pr.reps}
                  </span>
                </div>
              )
            })}
          </div>
        </>
      )}

      {newAchievs.length > 0 && (
        <>
          <div className="section-title">
            <h2>Erfolge freigeschaltet 🏅</h2>
          </div>
          <div className="list">
            {newAchievs.map((a) => (
              <div key={a.id} className="list-row" style={{ borderColor: 'rgba(255,194,75,0.35)' }}>
                <span style={{ fontSize: 28 }}>{a.icon}</span>
                <div className="grow">
                  <div className="title">{a.title}</div>
                  <div className="sub">{a.description}</div>
                </div>
                <span className="badge badge-warn">+{a.xp} XP</span>
              </div>
            ))}
          </div>
        </>
      )}

      <button className="btn btn-primary btn-block" style={{ marginTop: 26 }} onClick={clearSummary}>
        Weiter
      </button>
    </div>
  )
}
