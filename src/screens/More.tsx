import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/store'
import {
  bmi, bmiCategory, bmr, ACTIVITY_FACTORS, epley1RM, platesFor, fmtNumber, fmtClock,
  GOAL_LABELS, macroTargets, goalCalorieAdjustment,
} from '../utils/calc'
import type { Goal } from '../types'
import { SCAN_MODELS } from '../utils/foodScan'
import { Sheet, Segmented } from '../components/ui'
import {
  IconChevronLeft, IconChevronRight, IconScale, IconTarget, IconBolt, IconTimer,
  IconStopwatch, IconRuler, IconDownload, IconUpload, IconTrash, IconSettings, IconPlay, IconPause, IconX,
} from '../components/icons'

type Tool = 'bmi' | 'tdee' | '1rm' | 'plates' | 'hiit' | 'stopwatch' | 'profile' | null

export default function More() {
  const setScreen = useStore((s) => s.setScreen)
  const profile = useStore((s) => s.profile)
  const soundOn = useStore((s) => s.soundOn)
  const setSoundOn = useStore((s) => s.setSoundOn)
  const resetAll = useStore((s) => s.resetAll)
  const startTour = useStore((s) => s.startTour)
  const [tool, setTool] = useState<Tool>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function exportData() {
    const state = useStore.getState()
    const data = {
      app: 'IRONPULSE',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      workouts: state.workouts,
      prs: state.prs,
      bodyEntries: state.bodyEntries,
      foodEntries: state.foodEntries,
      waterLogs: state.waterLogs,
      customExercises: state.customExercises,
      customPlans: state.customPlans,
      xp: state.xp,
      unlockedAchievements: state.unlockedAchievements,
      coins: state.coins,
      freezes: state.freezes,
      freezeUsedDays: state.freezeUsedDays,
      questDone: state.questDone,
      chestOpened: state.chestOpened,
      weeklyClaimed: state.weeklyClaimed,
      monthlyBadges: state.monthlyBadges,
      ownedThemes: state.ownedThemes,
      activeTheme: state.activeTheme,
      favoriteRecipes: state.favoriteRecipes,
      cookedRecipes: state.cookedRecipes,
      shoppingList: state.shoppingList,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ironpulse-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function importData(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        if (data.app !== 'IRONPULSE') throw new Error('Kein IRONPULSE-Backup')
        useStore.setState({
          profile: data.profile,
          workouts: data.workouts ?? [],
          prs: data.prs ?? {},
          bodyEntries: data.bodyEntries ?? [],
          foodEntries: data.foodEntries ?? [],
          waterLogs: data.waterLogs ?? {},
          customExercises: data.customExercises ?? [],
          customPlans: data.customPlans ?? [],
          xp: data.xp ?? 0,
          unlockedAchievements: data.unlockedAchievements ?? {},
          coins: data.coins ?? 0,
          freezes: data.freezes ?? 0,
          freezeUsedDays: data.freezeUsedDays ?? [],
          questDone: data.questDone ?? {},
          chestOpened: data.chestOpened ?? {},
          weeklyClaimed: data.weeklyClaimed ?? [],
          monthlyBadges: data.monthlyBadges ?? [],
          ownedThemes: data.ownedThemes ?? ['volt'],
          activeTheme: data.activeTheme ?? 'volt',
          favoriteRecipes: data.favoriteRecipes ?? [],
          cookedRecipes: data.cookedRecipes ?? [],
          shoppingList: data.shoppingList ?? [],
        })
        useStore.getState().pushToast({ kind: 'info', title: 'Backup importiert ✓' })
      } catch {
        useStore.getState().pushToast({ kind: 'info', title: 'Import fehlgeschlagen', subtitle: 'Datei ist kein gültiges IRONPULSE-Backup.' })
      }
    }
    reader.readAsText(file)
  }

  const tools: { id: Tool; icon: JSX.Element; title: string; sub: string }[] = [
    { id: 'bmi', icon: <IconScale size={19} />, title: 'BMI-Rechner', sub: 'Body-Mass-Index' },
    { id: 'tdee', icon: <IconTarget size={19} />, title: 'Kalorienbedarf', sub: 'Grund- & Gesamtumsatz' },
    { id: '1rm', icon: <IconBolt size={19} />, title: '1RM-Rechner', sub: 'Maximalkraft schätzen' },
    { id: 'plates', icon: <IconRuler size={19} />, title: 'Scheiben-Rechner', sub: 'Hantel richtig beladen' },
    { id: 'hiit', icon: <IconTimer size={19} />, title: 'HIIT-Timer', sub: 'Intervall-Training' },
    { id: 'stopwatch', icon: <IconStopwatch size={19} />, title: 'Stoppuhr', sub: 'Zeit messen' },
  ]

  return (
    <div className="screen">
      <div className="topbar">
        <div className="hstack" style={{ gap: 10 }}>
          <button className="icon-btn" onClick={() => setScreen('dashboard')} aria-label="Zurück">
            <IconChevronLeft size={18} />
          </button>
          <h1>Mehr</h1>
        </div>
      </div>

      {/* Profil */}
      <button className="card pressable" style={{ width: '100%', textAlign: 'left' }} onClick={() => setTool('profile')}>
        <div className="card-row">
          <div
            className="avatar-dot"
            style={{ width: 52, height: 52, background: 'var(--accent)', color: 'var(--on-accent)', fontSize: 20 }}
          >
            {(profile.name || '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="grow" style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15.5 }}>{profile.name || 'Athlet'}</div>
            <div className="muted" style={{ fontSize: 12.5 }}>
              Ziel: {GOAL_LABELS[profile.goal]} · {profile.weeklyGoal}× Training/Woche
            </div>
          </div>
          <IconChevronRight size={17} style={{ color: 'var(--text-3)' }} />
        </div>
      </button>

      {/* Tools */}
      <div className="section-title">
        <h2>Tools</h2>
      </div>
      <div className="list">
        {tools.map((t) => (
          <button key={t.id} className="list-row pressable" onClick={() => setTool(t.id)}>
            <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {t.icon}
            </div>
            <div className="grow">
              <div className="title">{t.title}</div>
              <div className="sub">{t.sub}</div>
            </div>
            <IconChevronRight size={16} style={{ color: 'var(--text-3)' }} />
          </button>
        ))}
      </div>

      {/* Hilfe */}
      <div className="section-title">
        <h2>Hilfe</h2>
      </div>
      <button className="list-row pressable" onClick={startTour}>
        <div className="avatar-dot" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          <span style={{ fontSize: 18 }}>🧭</span>
        </div>
        <div className="grow">
          <div className="title">App-Tour starten</div>
          <div className="sub">Alle Funktionen Schritt für Schritt erklärt</div>
        </div>
        <IconChevronRight size={16} style={{ color: 'var(--text-3)' }} />
      </button>

      {/* Einstellungen */}
      <div className="section-title">
        <h2>Einstellungen</h2>
      </div>
      <div className="stack">
        <div className="card">
          <div className="row-between">
            <div className="hstack" style={{ gap: 10 }}>
              <IconSettings size={17} style={{ color: 'var(--text-2)' }} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>Timer-Sound</span>
            </div>
            <button
              className={`chip ${soundOn ? 'active' : ''}`}
              onClick={() => setSoundOn(!soundOn)}
            >
              {soundOn ? 'An' : 'Aus'}
            </button>
          </div>
        </div>
        <AiSettingsCard />
      </div>

      {/* Daten */}
      <div className="section-title">
        <h2>Daten</h2>
      </div>
      <div className="stack">
        <button className="list-row pressable" onClick={exportData}>
          <div className="avatar-dot" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <IconDownload size={18} />
          </div>
          <div className="grow">
            <div className="title">Backup exportieren</div>
            <div className="sub">Alle Daten als JSON-Datei sichern</div>
          </div>
        </button>
        <button className="list-row pressable" onClick={() => fileRef.current?.click()}>
          <div className="avatar-dot" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
            <IconUpload size={18} />
          </div>
          <div className="grow">
            <div className="title">Backup importieren</div>
            <div className="sub">Daten aus einer Sicherung wiederherstellen</div>
          </div>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) importData(f)
            e.target.value = ''
          }}
        />
        <button className="list-row pressable" onClick={() => setConfirmReset(true)}>
          <div className="avatar-dot" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <IconTrash size={18} />
          </div>
          <div className="grow">
            <div className="title" style={{ color: 'var(--danger)' }}>Alle Daten löschen</div>
            <div className="sub">App komplett zurücksetzen</div>
          </div>
        </button>
      </div>

      <p className="tiny" style={{ textAlign: 'center', marginTop: 26 }}>
        IRONPULSE v1.0 · Deine Daten bleiben lokal auf deinem Gerät 🔒
      </p>

      {/* Tool-Sheets */}
      <BmiSheet open={tool === 'bmi'} onClose={() => setTool(null)} />
      <TdeeSheet open={tool === 'tdee'} onClose={() => setTool(null)} />
      <OneRmSheet open={tool === '1rm'} onClose={() => setTool(null)} />
      <PlatesSheet open={tool === 'plates'} onClose={() => setTool(null)} />
      <HiitSheet open={tool === 'hiit'} onClose={() => setTool(null)} />
      <StopwatchSheet open={tool === 'stopwatch'} onClose={() => setTool(null)} />
      <ProfileSheet open={tool === 'profile'} onClose={() => setTool(null)} />

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Wirklich alles löschen?">
        <p className="muted" style={{ marginBottom: 16 }}>
          Alle Workouts, Rekorde, Körperdaten und Einstellungen werden unwiderruflich gelöscht. Exportiere vorher ein Backup!
        </p>
        <div className="stack">
          <button
            className="btn btn-danger btn-block"
            onClick={() => {
              resetAll()
              setConfirmReset(false)
            }}
          >
            <IconTrash size={16} /> Ja, alles löschen
          </button>
          <button className="btn btn-secondary btn-block" onClick={() => setConfirmReset(false)}>
            Abbrechen
          </button>
        </div>
      </Sheet>
    </div>
  )
}

// ─── KI-Foto-Erkennung ──────────────────────────────────────────────────────

function AiSettingsCard() {
  const apiKey = useStore((s) => s.apiKey)
  const setApiKey = useStore((s) => s.setApiKey)
  const scanModel = useStore((s) => s.scanModel)
  const setScanModel = useStore((s) => s.setScanModel)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: 4 }}>
        <div className="hstack" style={{ gap: 10 }}>
          <span style={{ fontSize: 16 }}>📸</span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>KI-Foto-Erkennung (Essen)</span>
        </div>
        {apiKey ? <span className="badge badge-success">Aktiv</span> : <span className="badge badge-muted">Nicht eingerichtet</span>}
      </div>
      <p className="tiny" style={{ marginBottom: 12 }}>
        Eigener Claude API-Schlüssel (bleibt lokal auf dem Gerät, ist nicht im Backup enthalten).
        Schlüssel gibt es auf console.anthropic.com.
      </p>

      {editing || !apiKey ? (
        <div className="stack" style={{ gap: 8 }}>
          <input
            className="input"
            type="password"
            placeholder="sk-ant-…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
          />
          <div className="hstack">
            <button
              className="btn btn-primary btn-sm btn-block"
              disabled={!draft.trim().startsWith('sk-ant-')}
              onClick={() => {
                setApiKey(draft)
                setDraft('')
                setEditing(false)
              }}
            >
              Speichern
            </button>
            {apiKey && (
              <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(false); setDraft('') }}>
                Abbrechen
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="hstack" style={{ gap: 8 }}>
          <span className="badge badge-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {apiKey.slice(0, 10)}…{apiKey.slice(-4)}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Ändern</button>
          <button className="btn btn-danger btn-sm" onClick={() => setApiKey('')}>Entfernen</button>
        </div>
      )}

      <div className="field" style={{ marginTop: 12 }}>
        <label>KI-Modell für die Analyse</label>
        <select className="select" value={scanModel} onChange={(e) => setScanModel(e.target.value)}>
          {SCAN_MODELS.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

// ─── BMI ────────────────────────────────────────────────────────────────────

function BmiSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile)
  const bodyEntries = useStore((s) => s.bodyEntries)
  const lastWeight = [...bodyEntries].reverse().find((e) => e.weightKg)?.weightKg ?? 75
  const [weight, setWeight] = useState(lastWeight)
  const [height, setHeight] = useState(profile.heightCm)

  const value = weight > 0 && height > 0 ? bmi(weight, height) : 0
  const cat = bmiCategory(value)

  return (
    <Sheet open={open} onClose={onClose} title="BMI-Rechner">
      <div className="stack-lg">
        <div className="grid-2">
          <div className="field">
            <label>Gewicht (kg)</label>
            <input className="input" type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Größe (cm)</label>
            <input className="input" type="number" inputMode="numeric" value={height} onChange={(e) => setHeight(Number(e.target.value))} />
          </div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 22 }}>
          <div className="hero-number">{fmtNumber(value, 1)}</div>
          <span className={`badge ${cat.tone === 'ok' ? 'badge-success' : cat.tone === 'warn' ? 'badge-warn' : 'badge-danger'}`} style={{ marginTop: 8 }}>
            {cat.label}
          </span>
          <p className="tiny" style={{ marginTop: 10 }}>
            Hinweis: Bei viel Muskelmasse überschätzt der BMI das Körperfett.
          </p>
        </div>
      </div>
    </Sheet>
  )
}

// ─── Kalorienbedarf ─────────────────────────────────────────────────────────

function TdeeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile)
  const updateProfile = useStore((s) => s.updateProfile)
  const bodyEntries = useStore((s) => s.bodyEntries)
  const lastWeight = [...bodyEntries].reverse().find((e) => e.weightKg)?.weightKg ?? 75
  const [weight, setWeight] = useState(lastWeight)
  const [activity, setActivity] = useState(1.375)
  const [goal, setGoal] = useState<Goal>(profile.goal)

  const age = new Date().getFullYear() - profile.birthYear
  const basal = bmr(profile.gender, weight, profile.heightCm, age)
  const total = basal * activity
  const target = total + goalCalorieAdjustment(goal)
  const macros = macroTargets(target, weight, goal)

  return (
    <Sheet open={open} onClose={onClose} title="Kalorienbedarf">
      <div className="stack-lg">
        <div className="field">
          <label>Gewicht (kg)</label>
          <input className="input" type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        </div>
        <div className="field">
          <label>Aktivitätslevel</label>
          <select className="select" value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
            {ACTIVITY_FACTORS.map((a) => (
              <option key={a.factor} value={a.factor}>{a.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Ziel</label>
          <select className="select" value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
            {Object.entries(GOAL_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="stat-grid">
          <div className="stat-tile">
            <span className="label">Grundumsatz</span>
            <span className="value">{fmtNumber(basal)}<small>kcal</small></span>
          </div>
          <div className="stat-tile">
            <span className="label">Gesamtumsatz</span>
            <span className="value">{fmtNumber(total)}<small>kcal</small></span>
          </div>
        </div>
        <div className="card" style={{ borderColor: 'var(--accent-border)' }}>
          <div className="row-between">
            <div>
              <div className="eyebrow" style={{ color: 'var(--accent)' }}>Empfohlenes Ziel</div>
              <div style={{ fontSize: 26, fontWeight: 800, marginTop: 2 }}>{fmtNumber(target)} kcal</div>
              <div className="tiny" style={{ marginTop: 4 }}>
                P {macros.protein} g · K {macros.carbs} g · F {macros.fat} g
              </div>
            </div>
          </div>
          <button
            className="btn btn-primary btn-block btn-sm"
            style={{ marginTop: 12 }}
            onClick={() => {
              updateProfile({
                calorieTarget: Math.round(target / 10) * 10,
                proteinTarget: macros.protein,
                carbsTarget: macros.carbs,
                fatTarget: macros.fat,
                goal,
              })
              onClose()
            }}
          >
            Als Tagesziel übernehmen
          </button>
        </div>
      </div>
    </Sheet>
  )
}

// ─── 1RM ────────────────────────────────────────────────────────────────────

function OneRmSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [weight, setWeight] = useState(100)
  const [reps, setReps] = useState(5)
  const max = epley1RM(weight, reps)
  const percents = [95, 90, 85, 80, 75, 70, 65, 60]

  return (
    <Sheet open={open} onClose={onClose} title="1RM-Rechner">
      <div className="stack-lg">
        <div className="grid-2">
          <div className="field">
            <label>Gewicht (kg)</label>
            <input className="input" type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Wiederholungen</label>
            <input className="input" type="number" inputMode="numeric" min={1} max={15} value={reps} onChange={(e) => setReps(Number(e.target.value))} />
          </div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 20 }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Geschätztes Maximum (Epley)</div>
          <div className="hero-number">{fmtNumber(max)} <span style={{ fontSize: 18, color: 'var(--text-2)' }}>kg</span></div>
        </div>
        <div>
          <h3 style={{ marginBottom: 8 }}>Trainingsgewichte</h3>
          <div className="stack" style={{ gap: 5 }}>
            {percents.map((p) => (
              <div key={p} className="row-between card" style={{ padding: '10px 14px' }}>
                <span className="muted" style={{ fontSize: 13 }}>{p} % · ~{p >= 90 ? '1-3' : p >= 80 ? '4-6' : p >= 70 ? '8-10' : '12+'} Wdh.</span>
                <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtNumber((max * p) / 100, 1)} kg</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  )
}

// ─── Scheiben-Rechner ───────────────────────────────────────────────────────

function PlatesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [target, setTarget] = useState(100)
  const [bar, setBar] = useState(20)
  const { plates, remainder } = platesFor(target, bar)

  const plateColor: Record<number, string> = {
    25: '#FF6B6B', 20: '#4FA8FF', 15: '#FFC24B', 10: '#4ADE80', 5: '#F2F3F7', 2.5: '#FF7AC2', 1.25: '#9FA3B1',
  }

  return (
    <Sheet open={open} onClose={onClose} title="Scheiben-Rechner">
      <div className="stack-lg">
        <div className="grid-2">
          <div className="field">
            <label>Zielgewicht (kg)</label>
            <input className="input" type="number" inputMode="decimal" step={2.5} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Stange (kg)</label>
            <select className="select" value={bar} onChange={(e) => setBar(Number(e.target.value))}>
              <option value={20}>20 kg (Standard)</option>
              <option value={15}>15 kg (Frauen)</option>
              <option value={10}>10 kg (Technik)</option>
              <option value={7.5}>7,5 kg (SZ-Stange)</option>
            </select>
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Pro Seite</div>
          {plates.length > 0 ? (
            <div className="hstack" style={{ gap: 5, alignItems: 'flex-end', minHeight: 86, justifyContent: 'center' }}>
              {/* Stangen-Ende */}
              <div style={{ width: 26, height: 10, background: 'var(--surface-3)', borderRadius: 3, marginBottom: 34 }} />
              {plates.map((p, i) => {
                const h = 34 + (p / 25) * 52
                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <div
                      style={{
                        width: p >= 15 ? 17 : p >= 5 ? 13 : 10,
                        height: h,
                        background: plateColor[p] ?? 'var(--text-2)',
                        borderRadius: 4,
                        opacity: 0.92,
                      }}
                    />
                    <span className="tiny" style={{ fontWeight: 700 }}>{fmtNumber(p, 2)}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="muted" style={{ textAlign: 'center' }}>
              {target <= bar ? 'Zielgewicht ist nicht schwerer als die Stange.' : 'Keine Scheiben nötig.'}
            </p>
          )}
          {remainder > 0 && (
            <p className="tiny" style={{ textAlign: 'center', marginTop: 10 }}>
              ⚠️ {fmtNumber(remainder * 2, 2)} kg nicht exakt beladbar (kleinste Scheibe: 1,25 kg)
            </p>
          )}
        </div>
      </div>
    </Sheet>
  )
}

// ─── HIIT-Timer ─────────────────────────────────────────────────────────────

type HiitPhase = 'idle' | 'work' | 'rest' | 'done'

function hiitBeep(freq: number, times: number) {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = freq
      const t0 = ctx.currentTime + i * 0.22
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.3, t0 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16)
      osc.start(t0)
      osc.stop(t0 + 0.18)
    }
    setTimeout(() => ctx.close(), times * 260 + 300)
  } catch { /* kein Audio */ }
}

function HiitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const soundOn = useStore((s) => s.soundOn)
  const [workSec, setWorkSec] = useState(30)
  const [restSec, setRestSec] = useState(15)
  const [rounds, setRounds] = useState(8)
  const [phase, setPhase] = useState<HiitPhase>('idle')
  const [round, setRound] = useState(1)
  const [remaining, setRemaining] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (phase === 'idle' || phase === 'done' || paused) return
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1
        // Phasenwechsel
        if (phase === 'work') {
          if (round >= rounds) {
            setPhase('done')
            if (soundOn) hiitBeep(660, 4)
            return 0
          }
          setPhase('rest')
          if (soundOn) hiitBeep(440, 1)
          return restSec
        } else {
          setRound((x) => x + 1)
          setPhase('work')
          if (soundOn) hiitBeep(880, 2)
          return workSec
        }
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase, paused, round, rounds, restSec, workSec, soundOn])

  function start() {
    setRound(1)
    setPhase('work')
    setRemaining(workSec)
    setPaused(false)
    if (soundOn) hiitBeep(880, 2)
  }

  function stop() {
    setPhase('idle')
    setPaused(false)
  }

  const total = phase === 'work' ? workSec : restSec
  const progress = total > 0 ? remaining / total : 0

  return (
    <Sheet open={open} onClose={() => { stop(); onClose() }} title="HIIT-Timer">
      {phase === 'idle' && (
        <div className="stack-lg">
          <div className="grid-3">
            <div className="field">
              <label>Belastung (s)</label>
              <input className="input" type="number" inputMode="numeric" min={5} step={5} value={workSec} onChange={(e) => setWorkSec(Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Pause (s)</label>
              <input className="input" type="number" inputMode="numeric" min={0} step={5} value={restSec} onChange={(e) => setRestSec(Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Runden</label>
              <input className="input" type="number" inputMode="numeric" min={1} max={50} value={rounds} onChange={(e) => setRounds(Number(e.target.value))} />
            </div>
          </div>
          <div className="chip-row">
            {[
              { w: 20, r: 10, n: 8, label: 'Tabata 20/10 ×8' },
              { w: 30, r: 15, n: 8, label: '30/15 ×8' },
              { w: 40, r: 20, n: 10, label: '40/20 ×10' },
              { w: 60, r: 30, n: 6, label: '60/30 ×6' },
            ].map((p) => (
              <button
                key={p.label}
                className="chip"
                onClick={() => {
                  setWorkSec(p.w)
                  setRestSec(p.r)
                  setRounds(p.n)
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="tiny">
            Gesamtdauer: {fmtClock(rounds * workSec + (rounds - 1) * restSec)}
          </p>
          <button className="btn btn-primary btn-block" onClick={start}>
            <IconPlay size={17} /> Start
          </button>
        </div>
      )}

      {(phase === 'work' || phase === 'rest') && (
        <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
          <span className={`badge ${phase === 'work' ? 'badge-accent' : 'badge-info'}`} style={{ fontSize: 13, padding: '6px 14px' }}>
            {phase === 'work' ? '🔥 BELASTUNG' : '😮‍💨 PAUSE'}
          </span>
          <div style={{ margin: '18px auto', width: 200 }}>
            <svg width={200} height={200} viewBox="0 0 200 200">
              <circle cx={100} cy={100} r={88} fill="none" stroke="var(--surface-3)" strokeWidth={12} />
              <circle
                cx={100}
                cy={100}
                r={88}
                fill="none"
                stroke={phase === 'work' ? 'var(--accent)' : 'var(--info)'}
                strokeWidth={12}
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 88}
                strokeDashoffset={2 * Math.PI * 88 * (1 - progress)}
                transform="rotate(-90 100 100)"
                style={{ transition: 'stroke-dashoffset 0.9s linear' }}
              />
              <text x={100} y={96} textAnchor="middle" fontSize={46} fontWeight={800} fill="var(--text)">
                {remaining}
              </text>
              <text x={100} y={126} textAnchor="middle" fontSize={14} fill="var(--text-2)">
                Runde {round}/{rounds}
              </text>
            </svg>
          </div>
          <div className="hstack" style={{ justifyContent: 'center', gap: 10 }}>
            <button className="btn btn-secondary" onClick={() => setPaused(!paused)}>
              {paused ? <IconPlay size={16} /> : <IconPause size={16} />}
              {paused ? 'Weiter' : 'Pause'}
            </button>
            <button className="btn btn-danger" onClick={stop}>
              <IconX size={16} /> Stopp
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: 52 }}>🎉</div>
          <h2 style={{ margin: '10px 0 4px' }}>Geschafft!</h2>
          <p className="muted">{rounds} Runden absolviert – stark!</p>
          <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={stop}>
            Neuer Durchgang
          </button>
        </div>
      )}
    </Sheet>
  )
}

// ─── Stoppuhr ───────────────────────────────────────────────────────────────

function StopwatchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [laps, setLaps] = useState<number[]>([])
  const startRef = useRef(0)

  useEffect(() => {
    if (!running) return
    startRef.current = Date.now() - elapsed
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 100)
    return () => clearInterval(t)
  }, [running]) // eslint-disable-line react-hooks/exhaustive-deps

  function reset() {
    setRunning(false)
    setElapsed(0)
    setLaps([])
  }

  const totalSec = elapsed / 1000
  const cs = Math.floor((elapsed % 1000) / 100)

  return (
    <Sheet open={open} onClose={() => { reset(); onClose() }} title="Stoppuhr">
      <div style={{ textAlign: 'center', padding: '14px 0' }}>
        <div className="hero-number" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {fmtClock(totalSec)}<span style={{ fontSize: 24, color: 'var(--text-2)' }}>,{cs}</span>
        </div>
        <div className="hstack" style={{ justifyContent: 'center', gap: 10, marginTop: 20 }}>
          <button className="btn btn-primary" onClick={() => setRunning(!running)}>
            {running ? <IconPause size={16} /> : <IconPlay size={16} />}
            {running ? 'Pause' : elapsed > 0 ? 'Weiter' : 'Start'}
          </button>
          {running && (
            <button className="btn btn-secondary" onClick={() => setLaps([elapsed, ...laps])}>
              Runde
            </button>
          )}
          {!running && elapsed > 0 && (
            <button className="btn btn-danger" onClick={reset}>
              Reset
            </button>
          )}
        </div>
        {laps.length > 0 && (
          <div className="stack" style={{ gap: 5, marginTop: 22, textAlign: 'left' }}>
            {laps.map((l, i) => (
              <div key={i} className="row-between card" style={{ padding: '9px 14px' }}>
                <span className="muted" style={{ fontSize: 13 }}>Runde {laps.length - i}</span>
                <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtClock(l / 1000)},{Math.floor((l % 1000) / 100)}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  )
}

// ─── Profil ─────────────────────────────────────────────────────────────────

function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile)
  const updateProfile = useStore((s) => s.updateProfile)
  const [draft, setDraft] = useState(profile)

  useEffect(() => {
    if (open) setDraft(profile)
  }, [open, profile])

  return (
    <Sheet open={open} onClose={onClose} title="Profil & Ziele">
      <div className="stack-lg">
        <div className="field">
          <label>Name</label>
          <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={24} />
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Geburtsjahr</label>
            <input className="input" type="number" value={draft.birthYear} onChange={(e) => setDraft({ ...draft, birthYear: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Größe (cm)</label>
            <input className="input" type="number" value={draft.heightCm} onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) })} />
          </div>
        </div>
        <div className="field">
          <label>Ziel</label>
          <Segmented<Goal>
            options={Object.entries(GOAL_LABELS).map(([value, label]) => ({ value: value as Goal, label }))}
            value={draft.goal}
            onChange={(goal) => setDraft({ ...draft, goal })}
          />
        </div>
        <div className="field">
          <label>Workouts pro Woche (Ziel)</label>
          <div className="segmented">
            {[2, 3, 4, 5, 6].map((n) => (
              <button key={n} className={draft.weeklyGoal === n ? 'active' : ''} onClick={() => setDraft({ ...draft, weeklyGoal: n })}>
                {n}×
              </button>
            ))}
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Kalorienziel (kcal)</label>
            <input className="input" type="number" value={draft.calorieTarget} onChange={(e) => setDraft({ ...draft, calorieTarget: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Wasserziel (ml)</label>
            <input className="input" type="number" step={250} value={draft.waterTargetMl} onChange={(e) => setDraft({ ...draft, waterTargetMl: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Protein (g)</label>
            <input className="input" type="number" value={draft.proteinTarget} onChange={(e) => setDraft({ ...draft, proteinTarget: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Kohlenhydrate (g)</label>
            <input className="input" type="number" value={draft.carbsTarget} onChange={(e) => setDraft({ ...draft, carbsTarget: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Fett (g)</label>
            <input className="input" type="number" value={draft.fatTarget} onChange={(e) => setDraft({ ...draft, fatTarget: Number(e.target.value) })} />
          </div>
        </div>
        <button
          className="btn btn-primary btn-block"
          onClick={() => {
            updateProfile(draft)
            onClose()
          }}
        >
          Speichern
        </button>
      </div>
    </Sheet>
  )
}
