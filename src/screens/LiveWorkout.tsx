import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/store'
import { getExercise, MUSCLE_LABELS } from '../data/exercises'
import { fmtClock, fmtCompact, workoutVolume, epley1RM, fmtNumber } from '../utils/calc'
import ExercisePicker, { ExerciseAvatar } from '../components/ExercisePicker'
import { Sheet } from '../components/ui'
import {
  IconPlus, IconCheck, IconX, IconTrash, IconTimer, IconMinus, IconInfo,
} from '../components/icons'

function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

function beep(times = 1) {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 880
      osc.type = 'sine'
      const t0 = ctx.currentTime + i * 0.25
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18)
      osc.start(t0)
      osc.stop(t0 + 0.2)
    }
    setTimeout(() => ctx.close(), times * 300 + 400)
  } catch {
    // Audio nicht verfügbar – still bleiben
  }
}

export default function LiveWorkout() {
  const aw = useStore((s) => s.activeWorkout)
  const finishWorkout = useStore((s) => s.finishWorkout)
  const cancelWorkout = useStore((s) => s.cancelWorkout)
  const addExerciseToActive = useStore((s) => s.addExerciseToActive)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const now = useNow()

  if (!aw) return null

  const elapsed = Math.floor((now - aw.startedAt) / 1000)
  const volume = workoutVolume(aw)
  const doneSets = aw.exercises.reduce((s, e) => s + e.sets.filter((x) => x.done).length, 0)
  const totalSets = aw.exercises.reduce((s, e) => s + e.sets.length, 0)
  const hasAnyDone = doneSets > 0

  return (
    <div className="screen" style={{ paddingBottom: 170 }}>
      <div className="live-header">
        <div className="hstack" style={{ gap: 10, minWidth: 0, flex: 1 }}>
          <span className="pulse-dot" style={{ flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: 14.5,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {aw.name}
            </div>
            <div className="tiny" style={{ whiteSpace: 'nowrap' }}>
              {fmtCompact(volume)} kg · {doneSets}/{totalSets} Sätze
            </div>
          </div>
        </div>
        <div className="hstack" style={{ gap: 8, flexShrink: 0 }}>
          <span className="live-timer">{fmtClock(elapsed)}</span>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => (hasAnyDone ? setConfirmFinish(true) : setConfirmCancel(true))}
          >
            Fertig
          </button>
          <button className="icon-btn" onClick={() => setConfirmCancel(true)} aria-label="Workout abbrechen">
            <IconX size={17} />
          </button>
        </div>
      </div>

      <div className="stack-lg">
        {aw.exercises.map((we) => (
          <ExerciseBlock key={we.exerciseId} exerciseId={we.exerciseId} />
        ))}

        <button className="btn btn-secondary btn-block" onClick={() => setPickerOpen(true)}>
          <IconPlus size={17} /> Übung hinzufügen
        </button>

        {aw.exercises.length === 0 && (
          <p className="muted" style={{ textAlign: 'center' }}>
            Füge deine erste Übung hinzu, um loszulegen. 💪
          </p>
        )}
      </div>

      <RestBar />

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addExerciseToActive}
        excludeIds={aw.exercises.map((e) => e.exerciseId)}
      />

      {/* Abbrechen bestätigen */}
      <Sheet open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Workout beenden?">
        <p className="muted" style={{ marginBottom: 18 }}>
          {hasAnyDone
            ? 'Du hast bereits Sätze abgeschlossen. Willst du das Workout verwerfen?'
            : 'Das Workout wird ohne Speichern beendet.'}
        </p>
        <div className="stack">
          <button
            className="btn btn-danger btn-block"
            onClick={() => {
              cancelWorkout()
              setConfirmCancel(false)
            }}
          >
            Workout verwerfen
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => setConfirmCancel(false)}>
            Weiter trainieren
          </button>
        </div>
      </Sheet>

      {/* Fertig bestätigen */}
      <Sheet open={confirmFinish} onClose={() => setConfirmFinish(false)} title="Workout abschließen?">
        <p className="muted" style={{ marginBottom: 18 }}>
          {doneSets} Sätze · {fmtCompact(volume)} kg Volumen · {fmtClock(elapsed)} Trainingszeit
        </p>
        <div className="stack">
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              setConfirmFinish(false)
              finishWorkout()
            }}
          >
            <IconCheck size={17} /> Abschließen & speichern
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => setConfirmFinish(false)}>
            Weiter trainieren
          </button>
        </div>
      </Sheet>
    </div>
  )
}

// ─── Übungsblock ────────────────────────────────────────────────────────────

function ExerciseBlock({ exerciseId }: { exerciseId: string }) {
  const customExercises = useStore((s) => s.customExercises)
  const we = useStore((s) => s.activeWorkout?.exercises.find((e) => e.exerciseId === exerciseId))
  const prs = useStore((s) => s.prs)
  const addSet = useStore((s) => s.addSet)
  const updateSet = useStore((s) => s.updateSet)
  const toggleSetDone = useStore((s) => s.toggleSetDone)
  const removeSet = useStore((s) => s.removeSet)
  const removeExercise = useStore((s) => s.removeExerciseFromActive)
  const setExerciseRest = useStore((s) => s.setExerciseRest)
  const [menuOpen, setMenuOpen] = useState(false)

  const exercise = getExercise(exerciseId, customExercises)
  if (!we || !exercise) return null

  const pr = prs[exerciseId]
  const isStrength = exercise.kind === 'strength'
  const unitCol = isStrength ? 'kg' : exercise.kind === 'cardio' ? 'km' : 'min'
  const repCol = isStrength ? 'Wdh' : 'min'

  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="row-between" style={{ marginBottom: 12 }}>
        <button className="hstack" style={{ gap: 10, textAlign: 'left' }} onClick={() => setMenuOpen(true)}>
          <ExerciseAvatar exercise={exercise} size={38} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{exercise.name}</div>
            <div className="tiny">
              {MUSCLE_LABELS[exercise.muscle]}
              {pr ? ` · Bestwert ${fmtNumber(pr.weight, 1)} kg × ${pr.reps}` : ''}
            </div>
          </div>
        </button>
        <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setMenuOpen(true)} aria-label="Übungsoptionen">
          <IconInfo size={15} />
        </button>
      </div>

      <div className="set-grid" style={{ marginBottom: 6 }}>
        <span className="head">Satz</span>
        <span className="head">{unitCol}</span>
        <span className="head">{repCol}</span>
        <span className="head">e1RM</span>
        <span />
      </div>

      <div className="stack" style={{ gap: 7 }}>
        {we.sets.map((s, i) => (
          <div key={s.id} className={`set-grid ${s.done ? 'set-done' : ''}`}>
            <span className="set-num">{s.isWarmup ? 'W' : i + 1}{s.isPR && s.done ? ' 🏆' : ''}</span>
            <input
              className="set-input"
              type="number"
              inputMode="decimal"
              min={0}
              step={isStrength ? 2.5 : 0.5}
              value={s.weight === 0 ? '' : s.weight}
              placeholder="0"
              onChange={(e) => updateSet(exerciseId, s.id, { weight: Number(e.target.value) })}
            />
            <input
              className="set-input"
              type="number"
              inputMode="numeric"
              min={0}
              value={s.reps === 0 ? '' : s.reps}
              placeholder="0"
              onChange={(e) => updateSet(exerciseId, s.id, { reps: Math.floor(Number(e.target.value)) })}
            />
            <span
              style={{
                textAlign: 'center',
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--text-3)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {isStrength && s.weight > 0 && s.reps > 0 ? fmtNumber(epley1RM(s.weight, s.reps)) : '–'}
            </span>
            <button
              className={`set-check ${s.done ? 'done' : ''}`}
              onClick={() => toggleSetDone(exerciseId, s.id)}
              aria-label={s.done ? 'Satz zurücksetzen' : 'Satz abschließen'}
            >
              <IconCheck size={17} strokeWidth={2.6} />
            </button>
          </div>
        ))}
      </div>

      <button
        className="btn btn-ghost btn-sm btn-block"
        style={{ marginTop: 10 }}
        onClick={() => addSet(exerciseId)}
      >
        <IconPlus size={14} /> Satz hinzufügen
      </button>

      {/* Übungs-Menü */}
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={exercise.name}>
        <div className="stack-lg">
          <div>
            <h3 style={{ marginBottom: 8 }}>Ausführung</h3>
            <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {exercise.instructions.map((t, i) => (
                <li key={i} style={{ fontSize: 13.5, color: 'var(--text-2)' }}>{t}</li>
              ))}
            </ol>
            {exercise.tip && (
              <p style={{ marginTop: 10, fontSize: 13, color: 'var(--accent)' }}>💡 {exercise.tip}</p>
            )}
          </div>
          <div className="field">
            <label>Pausenzeit nach Satz (Sekunden)</label>
            <div className="segmented">
              {[60, 90, 120, 180].map((sec) => (
                <button
                  key={sec}
                  className={we.restSec === sec ? 'active' : ''}
                  onClick={() => setExerciseRest(exerciseId, sec)}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
          {we.sets.length > 0 && (
            <button
              className="btn btn-secondary btn-block"
              onClick={() => {
                const last = we.sets[we.sets.length - 1]
                removeSet(exerciseId, last.id)
              }}
            >
              <IconMinus size={15} /> Letzten Satz entfernen
            </button>
          )}
          <button
            className="btn btn-danger btn-block"
            onClick={() => {
              removeExercise(exerciseId)
              setMenuOpen(false)
            }}
          >
            <IconTrash size={16} /> Übung entfernen
          </button>
        </div>
      </Sheet>
    </div>
  )
}

// ─── Rest-Timer ─────────────────────────────────────────────────────────────

function RestBar() {
  const restTimer = useStore((s) => s.restTimer)
  const stopRest = useStore((s) => s.stopRest)
  const adjustRest = useStore((s) => s.adjustRest)
  const soundOn = useStore((s) => s.soundOn)
  const now = useNow(250)
  const beepedRef = useRef(false)

  const remaining = restTimer ? Math.ceil((restTimer.endsAt - now) / 1000) : 0

  useEffect(() => {
    if (!restTimer) {
      beepedRef.current = false
      return
    }
    if (remaining <= 0 && !beepedRef.current) {
      beepedRef.current = true
      if (soundOn) beep(3)
      if (navigator.vibrate) navigator.vibrate([200, 100, 200])
      const t = setTimeout(stopRest, 1200)
      return () => clearTimeout(t)
    }
  }, [remaining, restTimer, soundOn, stopRest])

  if (!restTimer) return null
  const progress = Math.max(0, Math.min(1, remaining / restTimer.totalSec))

  return createPortal(
    <div className="rest-bar floating-only">
      <IconTimer size={20} style={{ color: 'var(--accent)', flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="row-between">
          <span className="time">{fmtClock(remaining)}</span>
          <div className="hstack" style={{ gap: 6 }}>
            <button className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => adjustRest(-15)} aria-label="15 Sekunden weniger">
              <IconMinus size={15} />
            </button>
            <button className="icon-btn" style={{ width: 34, height: 34 }} onClick={() => adjustRest(15)} aria-label="15 Sekunden mehr">
              <IconPlus size={15} />
            </button>
            <button className="btn btn-secondary btn-sm" onClick={stopRest}>
              Skip
            </button>
          </div>
        </div>
        <div className="progress-track" style={{ height: 5, marginTop: 8 }}>
          <div className="progress-fill" style={{ width: `${progress * 100}%`, transition: 'width 0.25s linear' }} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
