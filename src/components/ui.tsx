import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/store'
import { IconX } from './icons'

// ─── Bottom Sheet ───────────────────────────────────────────────────────────

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  // Portal an document.body: entkoppelt das Sheet von transformierten Vorfahren,
  // die sonst zum Containing Block für position:fixed würden.
  return createPortal(
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="sheet-handle" />
        {title && (
          <div className="sheet-header">
            <h2>{title}</h2>
            <button className="icon-btn" onClick={onClose} aria-label="Schließen">
              <IconX size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}

// ─── Fortschrittsring ───────────────────────────────────────────────────────

export function ProgressRing({
  size = 120,
  stroke = 10,
  progress,
  color = 'var(--accent)',
  track = 'var(--surface-3)',
  children,
}: {
  size?: number
  stroke?: number
  progress: number // 0..1
  color?: string
  track?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.2, 0.9, 0.3, 1)' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}

// ─── Segmented Control ──────────────────────────────────────────────────────

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o.value} className={o.value === value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ─── Stat-Kachel ────────────────────────────────────────────────────────────

export function StatTile({
  label,
  value,
  unit,
  delta,
  icon,
}: {
  label: string
  value: string
  unit?: string
  delta?: { text: string; dir: 'up' | 'down' | 'flat' }
  icon?: ReactNode
}) {
  return (
    <div className="stat-tile">
      <span className="label">
        {icon}
        {label}
      </span>
      <span className="value">
        {value}
        {unit && <small>{unit}</small>}
      </span>
      {delta && <span className={`delta ${delta.dir === 'flat' ? '' : delta.dir}`}>{delta.text}</span>}
    </div>
  )
}

// ─── Empty State ────────────────────────────────────────────────────────────

export function EmptyState({ icon, headline, text }: { icon: string; headline: string; text: string }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <div className="headline">{headline}</div>
      <p>{text}</p>
    </div>
  )
}

// ─── Toast-Anzeige ──────────────────────────────────────────────────────────

export function ToastHost() {
  const queue = useStore((s) => s.toastQueue)
  const pop = useStore((s) => s.popToast)

  useEffect(() => {
    if (queue.length === 0) return
    const t = setTimeout(pop, 3200)
    return () => clearTimeout(t)
  }, [queue, pop])

  if (queue.length === 0) return null
  const icons: Record<string, string> = { pr: '🏆', achievement: '🏅', quest: '🎯', coin: '🪙', info: '💡' }
  const visible = queue.slice(0, 2)
  return (
    <div className="toast-wrap">
      {visible.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          <span style={{ fontSize: 24 }}>{icons[t.kind] ?? '💡'}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{t.title}</div>
            {t.subtitle && <div className="muted" style={{ fontSize: 12 }}>{t.subtitle}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}
