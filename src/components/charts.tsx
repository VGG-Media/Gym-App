import { useMemo, useRef, useState, type ReactNode } from 'react'
import { fmtNumber } from '../utils/calc'

export interface Point {
  label: string
  value: number
}

function niceMax(v: number): number {
  if (v <= 0) return 10
  const pow = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return nice * pow
}

interface TooltipState {
  x: number
  y: number
  label: string
  value: string
}

function Tooltip({ t }: { t: TooltipState | null }) {
  if (!t) return null
  return (
    <div className="chart-tooltip" style={{ left: t.x, top: t.y }}>
      <div className="t-label">{t.label}</div>
      <div className="t-value">{t.value}</div>
    </div>
  )
}

// ─── Linien-Chart (eine Serie, Fläche 10 %, Crosshair-Hover) ────────────────

export function LineChart({
  data,
  color = 'var(--accent)',
  unit = '',
  height = 170,
  yFmt = (v: number) => fmtNumber(v),
}: {
  data: Point[]
  color?: string
  unit?: string
  height?: number
  yFmt?: (v: number) => string
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<TooltipState | null>(null)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const W = 340
  const H = height
  const pad = { l: 34, r: 14, t: 12, b: 22 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b

  const { max, min } = useMemo(() => {
    const vals = data.map((d) => d.value)
    const hi = niceMax(Math.max(...vals, 1))
    const lo = Math.min(...vals, 0) < 0 ? Math.min(...vals) : 0
    return { max: hi, min: lo }
  }, [data])

  if (data.length === 0) return null

  const x = (i: number) => pad.l + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw)
  const y = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih

  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ')
  const area = `${path} L${x(data.length - 1).toFixed(1)},${(pad.t + ih).toFixed(1)} L${x(0).toFixed(1)},${(pad.t + ih).toFixed(1)} Z`

  const gridVals = [0.25, 0.5, 0.75, 1].map((f) => min + (max - min) * f)

  function onMove(e: React.MouseEvent | React.TouchEvent) {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const relX = ((clientX - rect.left) / rect.width) * W
    let best = 0
    let bestDist = Infinity
    data.forEach((_, i) => {
      const d = Math.abs(x(i) - relX)
      if (d < bestDist) {
        bestDist = d
        best = i
      }
    })
    setHoverIdx(best)
    setTip({
      x: (x(best) / W) * rect.width,
      y: (y(data[best].value) / H) * rect.height,
      label: data[best].label,
      value: `${yFmt(data[best].value)}${unit ? ` ${unit}` : ''}`,
    })
  }

  const clear = () => {
    setTip(null)
    setHoverIdx(null)
  }

  const last = data.length - 1

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', display: 'block', touchAction: 'pan-y' }}
        onMouseMove={onMove}
        onMouseLeave={clear}
        onTouchStart={onMove}
        onTouchMove={onMove}
        onTouchEnd={clear}
      >
        {gridVals.map((v, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--chart-grid)" strokeWidth="1" />
            <text x={pad.l - 6} y={y(v) + 3.5} fontSize="9" fill="var(--text-3)" textAnchor="end">
              {fmtNumber(v)}
            </text>
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="var(--chart-axis)" strokeWidth="1" />

        <path d={area} fill={color} opacity="0.1" />
        <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {hoverIdx !== null && (
          <line
            x1={x(hoverIdx)}
            x2={x(hoverIdx)}
            y1={pad.t}
            y2={pad.t + ih}
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
        )}

        {/* Endpunkt-Marker mit Surface-Ring */}
        <circle cx={x(last)} cy={y(data[last].value)} r="6" fill="var(--surface)" />
        <circle cx={x(last)} cy={y(data[last].value)} r="4" fill={color} />

        {hoverIdx !== null && hoverIdx !== last && (
          <>
            <circle cx={x(hoverIdx)} cy={y(data[hoverIdx].value)} r="6" fill="var(--surface)" />
            <circle cx={x(hoverIdx)} cy={y(data[hoverIdx].value)} r="4" fill={color} />
          </>
        )}

        {/* X-Achsen-Beschriftung: erste, mittlere, letzte */}
        {[0, Math.floor(last / 2), last]
          .filter((v, i, a) => a.indexOf(v) === i)
          .map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 6}
              fontSize="9"
              fill="var(--text-3)"
              textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}
            >
              {data[i].label}
            </text>
          ))}
      </svg>
      <Tooltip t={tip} />
    </div>
  )
}

// ─── Balken-Chart (eine Serie, abgerundete Daten-Enden, Hover je Balken) ────

export function BarChart({
  data,
  color = 'var(--accent)',
  unit = '',
  height = 160,
  highlightLast = true,
}: {
  data: Point[]
  color?: string
  unit?: string
  height?: number
  highlightLast?: boolean
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<TooltipState | null>(null)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const W = 340
  const H = height
  const pad = { l: 34, r: 10, t: 12, b: 22 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b

  const max = useMemo(() => niceMax(Math.max(...data.map((d) => d.value), 1)), [data])
  if (data.length === 0) return null

  const band = iw / data.length
  const barW = Math.min(24, band * 0.55)
  const y = (v: number) => pad.t + ih - (v / max) * ih

  const gridVals = [0.5, 1].map((f) => max * f)

  function showTip(i: number) {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = pad.l + band * i + band / 2
    setHoverIdx(i)
    setTip({
      x: (cx / W) * rect.width,
      y: (y(data[i].value) / H) * rect.height,
      label: data[i].label,
      value: `${fmtNumber(data[i].value)}${unit ? ` ${unit}` : ''}`,
    })
  }

  const clear = () => {
    setTip(null)
    setHoverIdx(null)
  }

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }} onMouseLeave={clear}>
        {gridVals.map((v, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--chart-grid)" strokeWidth="1" />
            <text x={pad.l - 6} y={y(v) + 3.5} fontSize="9" fill="var(--text-3)" textAnchor="end">
              {fmtNumber(v)}
            </text>
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="var(--chart-axis)" strokeWidth="1" />

        {data.map((d, i) => {
          const cx = pad.l + band * i + band / 2
          const h = Math.max(0, ((d.value / max) * ih))
          const topY = pad.t + ih - h
          const r = Math.min(4, barW / 2, h)
          const isHi = highlightLast && i === data.length - 1
          const dim = hoverIdx !== null && hoverIdx !== i
          // Pfad: unten eckig (Baseline), oben 4px gerundet
          const path =
            h <= 0.5
              ? ''
              : `M${cx - barW / 2},${pad.t + ih} V${topY + r} Q${cx - barW / 2},${topY} ${cx - barW / 2 + r},${topY} H${cx + barW / 2 - r} Q${cx + barW / 2},${topY} ${cx + barW / 2},${topY + r} V${pad.t + ih} Z`
          return (
            <g key={i}>
              {path && (
                <path d={path} fill={color} opacity={dim ? 0.35 : isHi ? 1 : 0.75} style={{ transition: 'opacity 0.15s' }} />
              )}
              {/* Hit-Target größer als der Balken */}
              <rect
                x={pad.l + band * i}
                y={pad.t}
                width={band}
                height={ih}
                fill="transparent"
                onMouseEnter={() => showTip(i)}
                onTouchStart={() => showTip(i)}
              />
              <text x={cx} y={H - 6} fontSize="8.5" fill="var(--text-3)" textAnchor="middle">
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
      <Tooltip t={tip} />
    </div>
  )
}

// ─── Donut (Makros u. Ä., 2px Surface-Lücken, Legende) ──────────────────────

export interface DonutSegment {
  label: string
  value: number
  color: string
}

export function DonutChart({
  segments,
  size = 150,
  thickness = 16,
  center,
  legendFmt = (s: DonutSegment) => `${fmtNumber(s.value)} g`,
}: {
  segments: DonutSegment[]
  size?: number
  thickness?: number
  center?: ReactNode
  legendFmt?: (s: DonutSegment) => string
}) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  const gap = total > 0 ? 2.5 : 0 // px Surface-Lücke zwischen Segmenten

  let offset = 0
  const arcs = segments.map((s) => {
    const frac = total > 0 ? s.value / total : 0
    const len = Math.max(0, frac * c - gap)
    const arc = { ...s, dash: `${len} ${c - len}`, offset: -offset - gap / 2 }
    offset += frac * c
    return arc
  })

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div className="ring-wrap" style={{ width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={thickness} />
          {arcs.map(
            (a, i) =>
              a.value > 0 && (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={a.color}
                  strokeWidth={thickness}
                  strokeDasharray={a.dash}
                  strokeDashoffset={a.offset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray 0.5s ease' }}
                />
              ),
          )}
        </svg>
        <div className="ring-center">{center}</div>
      </div>
      <div className="stack" style={{ gap: 8, flex: 1 }}>
        {segments.map((s, i) => (
          <div key={i} className="row-between">
            <span className="hstack" style={{ gap: 7 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: s.color, display: 'inline-block' }} />
              <span style={{ fontSize: 12.5, color: 'var(--text-2)', fontWeight: 600 }}>{s.label}</span>
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{legendFmt(s)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Sparkline (Stat-Kacheln) ───────────────────────────────────────────────

export function Sparkline({ values, color = 'var(--accent)', width = 72, height = 26 }: {
  values: number[]
  color?: string
  width?: number
  height?: number
}) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const x = (i: number) => (i / (values.length - 1)) * (width - 6) + 3
  const y = (v: number) => height - 4 - ((v - min) / (max - min || 1)) * (height - 8)
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const li = values.length - 1
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <path d={path} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <circle cx={x(li)} cy={y(values[li])} r="2.6" fill={color} />
    </svg>
  )
}
