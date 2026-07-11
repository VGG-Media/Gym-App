import { useRef, useState } from 'react'
import { useStore } from '../store/store'
import {
  analyzeFoodPhoto, downscaleImage, ScanError,
  type FoodScanResult, type ScannedFoodItem,
} from '../utils/foodScan'
import { fmtNumber } from '../utils/calc'
import { IconCheck } from './icons'

type Phase = 'setup' | 'pick' | 'loading' | 'results' | 'error'

interface ResultRow extends ScannedFoodItem {
  include: boolean
  originalGrams: number
  original: ScannedFoodItem
}

export default function FoodScan({ onAdd, onBack }: {
  onAdd: (items: ScannedFoodItem[]) => void
  onBack: () => void
}) {
  const apiKey = useStore((s) => s.apiKey)
  const setApiKey = useStore((s) => s.setApiKey)
  const scanModel = useStore((s) => s.scanModel)
  const [phase, setPhase] = useState<Phase>(apiKey ? 'pick' : 'setup')
  const [keyDraft, setKeyDraft] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<{ msg: string; retryable: boolean } | null>(null)
  const [rows, setRows] = useState<ResultRow[]>([])
  const [notes, setNotes] = useState<string | undefined>()
  const [confidence, setConfidence] = useState<FoodScanResult['confidence']>('medium')
  const fileRef = useRef<HTMLInputElement>(null)
  const lastBase64 = useRef<string>('')

  async function handleFile(file: File) {
    setError(null)
    try {
      const { base64, dataUrl } = await downscaleImage(file)
      setPreview(dataUrl)
      lastBase64.current = base64
      await analyze(base64)
    } catch (e) {
      setError({ msg: e instanceof Error ? e.message : 'Bild konnte nicht verarbeitet werden.', retryable: false })
      setPhase('error')
    }
  }

  async function analyze(base64: string) {
    setPhase('loading')
    try {
      const result = await analyzeFoodPhoto(apiKey, scanModel, base64)
      setNotes(result.notes)
      setConfidence(result.confidence)
      setRows(
        result.items.map((i) => ({
          ...i,
          include: true,
          originalGrams: i.grams,
          original: { ...i },
        })),
      )
      setPhase('results')
    } catch (e) {
      const se = e instanceof ScanError ? e : new ScanError('Unbekannter Fehler.')
      setError({ msg: se.message, retryable: se.retryable })
      setPhase('error')
    }
  }

  /** Gramm anpassen → Nährwerte proportional skalieren */
  function updateGrams(idx: number, grams: number) {
    setRows((rs) =>
      rs.map((r, i) => {
        if (i !== idx) return r
        const f = r.originalGrams > 0 ? grams / r.originalGrams : 0
        return {
          ...r,
          grams,
          kcal: Math.round(r.original.kcal * f),
          protein: Math.round(r.original.protein * f * 10) / 10,
          carbs: Math.round(r.original.carbs * f * 10) / 10,
          fat: Math.round(r.original.fat * f * 10) / 10,
        }
      }),
    )
  }

  const selected = rows.filter((r) => r.include && r.kcal > 0)
  const totalKcal = selected.reduce((s, r) => s + r.kcal, 0)

  // ─── Key-Setup ────────────────────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className="stack-lg">
        <div style={{ textAlign: 'center', padding: '6px 0' }}>
          <div style={{ fontSize: 40 }}>📸</div>
          <h3 style={{ marginTop: 8 }}>KI-Foto-Erkennung einrichten</h3>
          <p className="muted" style={{ marginTop: 6, fontSize: 13 }}>
            Fotografiere dein Essen – die KI erkennt die Lebensmittel und schätzt Kalorien &amp; Makros automatisch.
          </p>
        </div>
        <div className="card" style={{ padding: 13 }}>
          <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.55 }}>
            Dafür brauchst du einmalig einen eigenen <strong style={{ color: 'var(--text)' }}>Claude API-Schlüssel</strong> von{' '}
            <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
              console.anthropic.com
            </a>
            . Der Schlüssel wird <strong style={{ color: 'var(--text)' }}>nur lokal auf deinem Gerät</strong> gespeichert;
            Fotos gehen direkt von dir an die Claude API. Eine Analyse kostet dich dort typischerweise 1–2 Cent.
          </p>
        </div>
        <div className="field">
          <label>API-Schlüssel</label>
          <input
            className="input"
            type="password"
            placeholder="sk-ant-…"
            value={keyDraft}
            onChange={(e) => setKeyDraft(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button
          className="btn btn-primary btn-block"
          disabled={!keyDraft.trim().startsWith('sk-ant-')}
          onClick={() => {
            setApiKey(keyDraft)
            setKeyDraft('')
            setPhase('pick')
          }}
        >
          Speichern &amp; loslegen
        </button>
        <button className="btn btn-ghost btn-block" onClick={onBack}>
          Zurück zur Suche
        </button>
      </div>
    )
  }

  // ─── Foto wählen ──────────────────────────────────────────────────────────
  if (phase === 'pick') {
    return (
      <div className="stack-lg">
        <button
          className="scan-drop pressable"
          onClick={() => fileRef.current?.click()}
          aria-label="Foto aufnehmen oder auswählen"
        >
          <span style={{ fontSize: 42 }}>📸</span>
          <span style={{ fontWeight: 700, fontSize: 15 }}>Foto aufnehmen oder auswählen</span>
          <span className="tiny">Die KI erkennt dein Essen und schätzt die Nährwerte</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleFile(f)
            e.target.value = ''
          }}
        />
        <button className="btn btn-ghost btn-block" onClick={onBack}>
          Zurück zur Suche
        </button>
      </div>
    )
  }

  // ─── Analyse läuft ────────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div style={{ textAlign: 'center', padding: '18px 0 26px' }}>
        {preview && <img src={preview} alt="Dein Essen" className="scan-preview" />}
        <div className="hstack" style={{ justifyContent: 'center', gap: 10, marginTop: 16 }}>
          <span className="pulse-dot" />
          <span style={{ fontWeight: 700, fontSize: 14.5 }}>KI analysiert dein Essen…</span>
        </div>
        <p className="tiny" style={{ marginTop: 8 }}>Erkennt Lebensmittel, schätzt Portionen &amp; Nährwerte</p>
      </div>
    )
  }

  // ─── Fehler ───────────────────────────────────────────────────────────────
  if (phase === 'error') {
    return (
      <div className="stack-lg" style={{ textAlign: 'center', padding: '10px 0' }}>
        <div style={{ fontSize: 38 }}>😕</div>
        <p className="muted" style={{ fontSize: 13.5 }}>{error?.msg}</p>
        <div className="stack">
          {error?.retryable && lastBase64.current && (
            <button className="btn btn-primary btn-block" onClick={() => analyze(lastBase64.current)}>
              Erneut versuchen
            </button>
          )}
          <button className="btn btn-secondary btn-block" onClick={() => setPhase('pick')}>
            Anderes Foto wählen
          </button>
          <button className="btn btn-ghost btn-block" onClick={onBack}>
            Zurück zur Suche
          </button>
        </div>
      </div>
    )
  }

  // ─── Ergebnisse ───────────────────────────────────────────────────────────
  return (
    <div className="stack-lg">
      <div className="hstack" style={{ gap: 12 }}>
        {preview && <img src={preview} alt="Dein Essen" className="scan-preview" style={{ width: 74, height: 74 }} />}
        <div style={{ flex: 1 }}>
          <h3>{rows.length > 0 ? 'Erkannt! 🎉' : 'Nichts erkannt'}</h3>
          <div className="hstack" style={{ gap: 6, marginTop: 5 }}>
            <span className={`badge ${confidence === 'high' ? 'badge-success' : confidence === 'medium' ? 'badge-warn' : 'badge-danger'}`}>
              Sicherheit: {confidence === 'high' ? 'hoch' : confidence === 'medium' ? 'mittel' : 'niedrig'}
            </span>
          </div>
        </div>
      </div>

      {notes && <p className="tiny" style={{ marginTop: -6 }}>💡 {notes}</p>}

      {rows.length === 0 ? (
        <button className="btn btn-secondary btn-block" onClick={() => setPhase('pick')}>
          Anderes Foto versuchen
        </button>
      ) : (
        <>
          <div className="stack" style={{ gap: 8 }}>
            {rows.map((r, i) => (
              <div key={i} className="card" style={{ padding: 12, opacity: r.include ? 1 : 0.45 }}>
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</span>
                  <button
                    className={`set-check ${r.include ? 'done' : ''}`}
                    style={{ width: 30, height: 30 }}
                    onClick={() => setRows((rs) => rs.map((x, j) => (j === i ? { ...x, include: !x.include } : x)))}
                    aria-label={r.include ? 'Abwählen' : 'Auswählen'}
                  >
                    <IconCheck size={14} strokeWidth={2.6} />
                  </button>
                </div>
                <div className="hstack" style={{ gap: 10 }}>
                  <div className="hstack" style={{ gap: 6 }}>
                    <input
                      className="set-input"
                      style={{ width: 72 }}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={r.grams === 0 ? '' : r.grams}
                      onChange={(e) => updateGrams(i, Math.max(0, Number(e.target.value)))}
                    />
                    <span className="tiny">g</span>
                  </div>
                  <span className="tiny" style={{ flex: 1, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    <strong style={{ color: 'var(--text)', fontSize: 13 }}>{fmtNumber(r.kcal)} kcal</strong>
                    {' · '}P {fmtNumber(r.protein, 1)} · K {fmtNumber(r.carbs, 1)} · F {fmtNumber(r.fat, 1)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="tiny" style={{ textAlign: 'center' }}>
            KI-Schätzung – Mengen kannst du oben anpassen, Nährwerte skalieren mit.
          </p>

          <button
            className="btn btn-primary btn-block"
            disabled={selected.length === 0}
            onClick={() => onAdd(selected.map(({ include, originalGrams, original, ...item }) => item))}
          >
            {selected.length} {selected.length === 1 ? 'Eintrag' : 'Einträge'} übernehmen · {fmtNumber(totalKcal)} kcal
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => setPhase('pick')}>
            Anderes Foto
          </button>
        </>
      )}
    </div>
  )
}
