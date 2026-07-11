import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { questsForDay, THEMES, FREEZE_PRICE, MAX_FREEZES, QUEST_COIN_REWARD } from '../data/quests'
import { todayKey, fmtNumber } from '../utils/calc'
import { Sheet } from './ui'
import { IconCheck } from './icons'

// ─── Coins-Anzeige (Topbar) ─────────────────────────────────────────────────

export function CoinsPill({ onClick }: { onClick: () => void }) {
  const coins = useStore((s) => s.coins)
  return (
    <button className="coins-pill pressable" onClick={onClick} aria-label="Belohnungs-Shop öffnen">
      <span className="coin-ic">🪙</span>
      {fmtNumber(coins)}
    </button>
  )
}

// ─── Tages-Quests + Truhe ───────────────────────────────────────────────────

export function QuestCard() {
  const workouts = useStore((s) => s.workouts)
  const waterLogs = useStore((s) => s.waterLogs)
  const foodEntries = useStore((s) => s.foodEntries)
  const bodyEntries = useStore((s) => s.bodyEntries)
  const profile = useStore((s) => s.profile)
  const questDone = useStore((s) => s.questDone)
  const chestOpened = useStore((s) => s.chestOpened)
  const openChest = useStore((s) => s.openChest)

  const today = todayKey()
  const quests = useMemo(() => questsForDay(today), [today])
  const snapshot = { workouts, waterLogs, foodEntries, bodyEntries, profile }
  const done = questDone[today] ?? []
  const doneCount = quests.filter((q) => done.includes(q.id)).length
  const chestCoins = chestOpened[today]

  return (
    <div className="card quest-card">
      <div className="row-between" style={{ marginBottom: 12 }}>
        <div className="hstack" style={{ gap: 8 }}>
          <span style={{ fontSize: 17 }}>🎯</span>
          <h3>Tages-Quests</h3>
        </div>
        <span className={`badge ${doneCount === 3 ? 'badge-accent' : 'badge-muted'}`}>{doneCount}/3</span>
      </div>

      <div className="stack" style={{ gap: 10 }}>
        {quests.map((q) => {
          const isDone = done.includes(q.id)
          const target = q.target(profile)
          const progress = Math.min(q.progress(snapshot, today), target)
          return (
            <div key={q.id} className={`quest-row ${isDone ? 'done' : ''}`}>
              <span className="q-icon">{q.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="q-title">{q.title(profile)}</div>
                <div className="progress-track" style={{ height: 5, marginTop: 5 }}>
                  <div className="progress-fill" style={{ width: `${(progress / target) * 100}%` }} />
                </div>
              </div>
              <div className="q-state">
                {isDone ? (
                  <span className="q-check">
                    <IconCheck size={13} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="tiny" style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                    {fmtNumber(progress)}/{fmtNumber(target)}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Truhe */}
      <div className="divider" style={{ margin: '13px 0' }} />
      {chestCoins !== undefined ? (
        <div className="chest-done">
          🎁 Truhe geöffnet · <strong>+{chestCoins} Coins</strong> kassiert ✓
        </div>
      ) : doneCount === 3 ? (
        <button className="chest-btn" onClick={openChest}>
          🎁 Belohnungs-Truhe öffnen!
        </button>
      ) : (
        <p className="tiny" style={{ textAlign: 'center' }}>
          Schließe alle 3 Quests ab und öffne die Belohnungs-Truhe 🎁 · je Quest +{QUEST_COIN_REWARD} 🪙
        </p>
      )}
    </div>
  )
}

// ─── Shop-Sheet ─────────────────────────────────────────────────────────────

export function RewardsShopSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const coins = useStore((s) => s.coins)
  const freezes = useStore((s) => s.freezes)
  const buyFreeze = useStore((s) => s.buyFreeze)
  const ownedThemes = useStore((s) => s.ownedThemes)
  const activeTheme = useStore((s) => s.activeTheme)
  const buyTheme = useStore((s) => s.buyTheme)
  const setTheme = useStore((s) => s.setTheme)
  const [confirmTheme, setConfirmTheme] = useState<string | null>(null)

  const pending = THEMES.find((t) => t.id === confirmTheme)

  return (
    <Sheet open={open} onClose={onClose} title="Belohnungs-Shop">
      <div className="stack-lg">
        <div className="card" style={{ textAlign: 'center', borderColor: 'var(--accent-border)' }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Dein Guthaben</div>
          <div className="hero-number">🪙 {fmtNumber(coins)}</div>
          <p className="tiny" style={{ marginTop: 6 }}>
            Verdiene Coins durch Workouts (+25), Tages-Quests (+10), Truhen, Wochen-Challenges (+75) und Erfolge.
          </p>
        </div>

        {/* Streak-Schutz */}
        <div>
          <h3 style={{ marginBottom: 8 }}>Streak-Schutz</h3>
          <div className="list-row">
            <span style={{ fontSize: 26 }}>🛡️</span>
            <div className="grow">
              <div className="title">Streak-Schutz</div>
              <div className="sub">
                Rettet deine Streak automatisch, wenn du einen Tag aussetzt · Besitz: {freezes}/{MAX_FREEZES}
              </div>
            </div>
            <button
              className="btn btn-primary btn-sm"
              disabled={coins < FREEZE_PRICE || freezes >= MAX_FREEZES}
              onClick={buyFreeze}
            >
              {freezes >= MAX_FREEZES ? 'Max.' : `${FREEZE_PRICE} 🪙`}
            </button>
          </div>
        </div>

        {/* Themes */}
        <div>
          <h3 style={{ marginBottom: 3 }}>App-Themes</h3>
          <p className="tiny" style={{ marginBottom: 10 }}>Schalte neue Akzentfarben für die ganze App frei.</p>
          <div className="theme-grid">
            {THEMES.map((t) => {
              const owned = ownedThemes.includes(t.id)
              const active = activeTheme === t.id
              return (
                <button
                  key={t.id}
                  className={`theme-tile pressable ${active ? 'active' : ''}`}
                  onClick={() => {
                    if (active) return
                    if (owned) setTheme(t.id)
                    else setConfirmTheme(t.id)
                  }}
                >
                  <span className="swatch" style={{ background: t.accent }} />
                  <span className="t-name">{t.name}</span>
                  <span className="tiny">
                    {active ? 'Aktiv ✓' : owned ? 'Anwenden' : t.price === 0 ? 'Gratis' : `${t.price} 🪙`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Kauf bestätigen */}
      <Sheet open={!!pending} onClose={() => setConfirmTheme(null)} title={`Theme „${pending?.name}“ kaufen?`}>
        {pending && (
          <div className="stack">
            <div className="hstack" style={{ gap: 10, marginBottom: 6 }}>
              <span className="swatch" style={{ background: pending.accent, width: 34, height: 34, borderRadius: 11, display: 'inline-block' }} />
              <p className="muted">
                Kostet <strong style={{ color: 'var(--text)' }}>{pending.price} 🪙</strong> · Du hast {fmtNumber(coins)} 🪙
              </p>
            </div>
            <button
              className="btn btn-primary btn-block"
              disabled={coins < pending.price}
              onClick={() => {
                buyTheme(pending.id)
                setConfirmTheme(null)
              }}
            >
              {coins < pending.price ? 'Nicht genug Coins' : 'Freischalten & anwenden'}
            </button>
            <button className="btn btn-secondary btn-block" onClick={() => setConfirmTheme(null)}>
              Abbrechen
            </button>
          </div>
        )}
      </Sheet>
    </Sheet>
  )
}
