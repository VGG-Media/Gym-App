import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/store'
import { FOODS } from '../data/foods'
import type { MealType, FoodItem } from '../types'
import { fmtNumber, todayKey, addDays, fmtDateShort } from '../utils/calc'
import { Sheet, ProgressRing, Segmented } from '../components/ui'
import { DonutChart } from '../components/charts'
import FoodScan from '../components/FoodScan'
import Recipes, { ShoppingListSheet } from './Recipes'
import {
  IconPlus, IconSearch, IconTrash, IconDrop, IconChevronLeft, IconChevronRight, IconCamera, IconCart,
} from '../components/icons'

/** Passende Mahlzeit zur aktuellen Uhrzeit (für den Schnell-Scan) */
function mealByTime(): MealType {
  const h = new Date().getHours()
  if (h < 11) return 'breakfast'
  if (h < 15) return 'lunch'
  if (h < 18) return 'snack'
  return 'dinner'
}

const MEALS: { id: MealType; label: string; emoji: string }[] = [
  { id: 'breakfast', label: 'Frühstück', emoji: '🌅' },
  { id: 'lunch', label: 'Mittagessen', emoji: '☀️' },
  { id: 'dinner', label: 'Abendessen', emoji: '🌙' },
  { id: 'snack', label: 'Snacks', emoji: '🍎' },
]

// Validierte Kategorie-Farben für den Makro-Donut (dunkle Fläche)
const MACRO_COLORS = { protein: '#69950F', carbs: '#4A8DE8', fat: '#D45F1E' }

export default function Nutrition() {
  const profile = useStore((s) => s.profile)
  const foodEntries = useStore((s) => s.foodEntries)
  const deleteFoodEntry = useStore((s) => s.deleteFoodEntry)
  const waterLogs = useStore((s) => s.waterLogs)
  const addWater = useStore((s) => s.addWater)
  const view = useStore((s) => s.nutritionView)
  const setView = useStore((s) => s.setNutritionView)
  const shoppingCount = useStore((s) => s.shoppingList.filter((x) => !x.done).length)
  const [shoppingOpen, setShoppingOpen] = useState(false)
  const [date, setDate] = useState(todayKey())
  const [addMeal, setAddMeal] = useState<MealType | null>(null)
  const [startInScan, setStartInScan] = useState(false)

  const dayEntries = useMemo(() => foodEntries.filter((e) => e.date === date), [foodEntries, date])
  const totals = useMemo(
    () =>
      dayEntries.reduce(
        (acc, e) => ({
          kcal: acc.kcal + e.kcal,
          protein: acc.protein + e.protein,
          carbs: acc.carbs + e.carbs,
          fat: acc.fat + e.fat,
        }),
        { kcal: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [dayEntries],
  )

  const isToday = date === todayKey()
  const water = waterLogs[date] ?? 0
  const kcalLeft = Math.round(profile.calorieTarget - totals.kcal)

  return (
    <div className="screen">
      <div className="topbar">
        <h1>Ernährung</h1>
        {view === 'recipes' ? (
          <button className="icon-btn cart-btn" onClick={() => setShoppingOpen(true)} aria-label="Einkaufsliste öffnen">
            <IconCart size={18} />
            {shoppingCount > 0 && <span className="cart-count">{shoppingCount}</span>}
          </button>
        ) : (
          <div className="hstack" style={{ gap: 6 }}>
            <button
              className="icon-btn scan-topbar-btn"
              onClick={() => {
                setStartInScan(true)
                setAddMeal(mealByTime())
              }}
              aria-label="Essen mit KI scannen"
              title="Essen fotografieren & automatisch tracken"
            >
              <IconCamera size={18} />
            </button>
            <button className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label="Vorheriger Tag">
              <IconChevronLeft size={17} />
            </button>
            <span style={{ fontWeight: 700, fontSize: 13.5, minWidth: 64, textAlign: 'center' }}>
              {isToday ? 'Heute' : fmtDateShort(date)}
            </span>
            <button
              className="icon-btn"
              onClick={() => setDate(addDays(date, 1))}
              disabled={isToday}
              style={{ opacity: isToday ? 0.35 : 1 }}
              aria-label="Nächster Tag"
            >
              <IconChevronRight size={17} />
            </button>
          </div>
        )}
      </div>

      <div className="tour-recipes-switch" style={{ marginBottom: 14 }}>
        <Segmented
          options={[
            { value: 'diary', label: '📒 Tagebuch' },
            { value: 'recipes', label: '👨‍🍳 Rezepte & Snacks' },
          ]}
          value={view}
          onChange={setView}
        />
      </div>

      {view === 'recipes' && <Recipes />}
      <ShoppingListSheet open={shoppingOpen} onClose={() => setShoppingOpen(false)} />

      {view === 'diary' && (
        <>
          {/* Kalorien-Übersicht */}
          <div className="card-hero">
            <div className="card-row" style={{ gap: 18 }}>
              <ProgressRing
                size={116}
                stroke={11}
                progress={profile.calorieTarget > 0 ? totals.kcal / profile.calorieTarget : 0}
                color={kcalLeft < 0 ? 'var(--warn)' : 'var(--accent)'}
              >
                <span style={{ fontSize: 22, fontWeight: 800 }}>{fmtNumber(totals.kcal)}</span>
                <span className="tiny">von {fmtNumber(profile.calorieTarget)} kcal</span>
              </ProgressRing>
              <div style={{ flex: 1 }}>
                <div className="eyebrow" style={{ color: 'var(--accent)' }}>Tagesbilanz</div>
                <div style={{ fontSize: 24, fontWeight: 800, marginTop: 3 }}>
                  {kcalLeft >= 0 ? `${fmtNumber(kcalLeft)} kcal` : `+${fmtNumber(-kcalLeft)} kcal`}
                </div>
                <p className="muted" style={{ fontSize: 12.5 }}>
                  {kcalLeft >= 0 ? 'noch übrig' : 'über deinem Ziel'}
                </p>
              </div>
            </div>
          </div>

          {/* Makros */}
          <div className="card" style={{ marginTop: 12 }}>
            <h3 style={{ marginBottom: 12 }}>Makronährstoffe</h3>
            <DonutChart
              size={130}
              thickness={15}
              segments={[
                { label: 'Protein', value: Math.round(totals.protein), color: MACRO_COLORS.protein },
                { label: 'Kohlenhydrate', value: Math.round(totals.carbs), color: MACRO_COLORS.carbs },
                { label: 'Fett', value: Math.round(totals.fat), color: MACRO_COLORS.fat },
              ]}
              center={
                <>
                  <span style={{ fontSize: 17, fontWeight: 800 }}>{fmtNumber(totals.protein)} g</span>
                  <span className="tiny">Protein</span>
                </>
              }
              legendFmt={(s) => {
                const target =
                  s.label === 'Protein' ? profile.proteinTarget : s.label === 'Kohlenhydrate' ? profile.carbsTarget : profile.fatTarget
                return `${fmtNumber(s.value)} / ${fmtNumber(target)} g`
              }}
            />
          </div>

          {/* Wasser */}
          <div className="card" style={{ marginTop: 12 }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <span className="hstack" style={{ gap: 8 }}>
                <IconDrop size={17} style={{ color: 'var(--info)' }} />
                <span style={{ fontWeight: 700, fontSize: 14.5 }}>
                  {fmtNumber(water)} <span className="muted">/ {fmtNumber(profile.waterTargetMl)} ml</span>
                </span>
              </span>
              {water >= profile.waterTargetMl && <span className="badge badge-success">Ziel erreicht ✓</span>}
            </div>
            <div className="progress-track" style={{ marginBottom: 12 }}>
              <div
                className="progress-fill"
                style={{ width: `${Math.min(100, (water / profile.waterTargetMl) * 100)}%`, background: 'var(--info)' }}
              />
            </div>
            {isToday && (
              <div className="water-buttons">
                {[200, 300, 500].map((ml) => (
                  <button key={ml} className="btn btn-secondary btn-sm" onClick={() => addWater(ml)}>
                    +{ml} ml
                  </button>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={() => addWater(-200)}>
                  −200
                </button>
              </div>
            )}
          </div>

          {/* Mahlzeiten */}
          {MEALS.map((meal) => {
            const entries = dayEntries.filter((e) => e.meal === meal.id)
            const mealKcal = entries.reduce((s, e) => s + e.kcal, 0)
            return (
              <div key={meal.id}>
                <div className="section-title">
                  <h2>
                    {meal.emoji} {meal.label}
                  </h2>
                  <span className="muted" style={{ fontSize: 13, fontWeight: 600 }}>
                    {fmtNumber(mealKcal)} kcal
                  </span>
                </div>
                <div className="list">
                  {entries.map((e) => (
                    <div key={e.id} className="list-row">
                      <div className="grow">
                        <div className="title">{e.name}</div>
                        <div className="sub">
                          {fmtNumber(e.grams)} g · P {fmtNumber(e.protein)} · K {fmtNumber(e.carbs)} · F {fmtNumber(e.fat)}
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 13.5, whiteSpace: 'nowrap' }}>{fmtNumber(e.kcal)} kcal</span>
                      <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => deleteFoodEntry(e.id)} aria-label="Eintrag löschen">
                        <IconTrash size={14} />
                      </button>
                    </div>
                  ))}
                  <button className="btn btn-ghost btn-sm btn-block" onClick={() => setAddMeal(meal.id)}>
                    <IconPlus size={14} /> Lebensmittel hinzufügen
                  </button>
                </div>
              </div>
            )
          })}

        </>
      )}

      <AddFoodSheet
        meal={addMeal}
        date={date}
        startInScan={startInScan}
        onClose={() => {
          setAddMeal(null)
          setStartInScan(false)
        }}
      />
    </div>
  )
}

// ─── Lebensmittel hinzufügen ────────────────────────────────────────────────

function AddFoodSheet({ meal, date, startInScan = false, onClose }: {
  meal: MealType | null
  date: string
  startInScan?: boolean
  onClose: () => void
}) {
  const addFoodEntry = useStore((s) => s.addFoodEntry)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<FoodItem | null>(null)
  const [grams, setGrams] = useState(100)
  const [customMode, setCustomMode] = useState(false)
  const [scanMode, setScanMode] = useState(false)
  const [custom, setCustom] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '' })

  // Schnell-Scan aus der Topbar: Sheet direkt im Scan-Modus öffnen
  useEffect(() => {
    if (meal) setScanMode(startInScan)
  }, [meal, startInScan])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FOODS.filter((f) => q === '' || f.name.toLowerCase().includes(q)).slice(0, 30)
  }, [query])

  function reset() {
    setQuery('')
    setSelected(null)
    setGrams(100)
    setCustomMode(false)
    setScanMode(false)
    setCustom({ name: '', kcal: '', protein: '', carbs: '', fat: '' })
  }

  function close() {
    reset()
    onClose()
  }

  function addSelected() {
    if (!meal || !selected) return
    const f = grams / 100
    addFoodEntry({
      date,
      meal,
      name: selected.name,
      grams,
      kcal: Math.round(selected.kcal * f),
      protein: Math.round(selected.protein * f * 10) / 10,
      carbs: Math.round(selected.carbs * f * 10) / 10,
      fat: Math.round(selected.fat * f * 10) / 10,
    })
    close()
  }

  function addCustom() {
    if (!meal || !custom.name.trim() || custom.kcal === '') return
    addFoodEntry({
      date,
      meal,
      name: custom.name.trim(),
      grams: 0,
      kcal: Math.round(Number(custom.kcal) || 0),
      protein: Number(custom.protein) || 0,
      carbs: Number(custom.carbs) || 0,
      fat: Number(custom.fat) || 0,
    })
    close()
  }

  return (
    <Sheet open={!!meal} onClose={close} title={scanMode ? 'Essen scannen' : 'Lebensmittel hinzufügen'}>
      {scanMode && meal && (
        <FoodScan
          onBack={() => setScanMode(false)}
          onAdd={(items) => {
            for (const item of items) {
              addFoodEntry({ date, meal, ...item })
            }
            close()
          }}
        />
      )}
      {!scanMode && !selected && !customMode && (
        <>
          <button className="btn btn-primary btn-block scan-cta" style={{ marginBottom: 12 }} onClick={() => setScanMode(true)}>
            📸 Mit KI scannen – Foto vom Essen machen
          </button>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <IconSearch size={17} style={{ position: 'absolute', left: 13, top: 13, color: 'var(--text-3)' }} />
            <input
              className="input"
              style={{ paddingLeft: 40 }}
              placeholder="Suchen (z. B. Hähnchen, Reis…)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary btn-block" style={{ marginBottom: 12 }} onClick={() => setCustomMode(true)}>
            <IconPlus size={15} /> Eigenen Eintrag erstellen
          </button>
          <div className="list">
            {filtered.map((f) => (
              <button key={f.id} className="list-row pressable" onClick={() => setSelected(f)}>
                <div className="grow">
                  <div className="title">{f.name}</div>
                  <div className="sub">
                    {fmtNumber(f.kcal)} kcal · P {fmtNumber(f.protein)} · K {fmtNumber(f.carbs)} · F {fmtNumber(f.fat)} (pro 100 g)
                  </div>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="muted" style={{ textAlign: 'center', padding: '18px 0' }}>Nichts gefunden – lege einen eigenen Eintrag an.</p>
            )}
          </div>
        </>
      )}

      {selected && (
        <div className="stack-lg">
          <div>
            <h3>{selected.name}</h3>
            {selected.unit && <p className="tiny" style={{ marginTop: 3 }}>{selected.unit}</p>}
          </div>
          <div className="field">
            <label>Menge (g)</label>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              value={grams}
              onChange={(e) => setGrams(Math.max(0, Number(e.target.value)))}
              autoFocus
            />
          </div>
          <div className="chip-row">
            {[50, 100, 150, 200, 250, 300].map((g) => (
              <button key={g} className={`chip ${grams === g ? 'active' : ''}`} onClick={() => setGrams(g)}>
                {g} g
              </button>
            ))}
          </div>
          <div className="card" style={{ padding: 13 }}>
            <div className="row-between" style={{ fontSize: 13.5 }}>
              <span className="muted">Kalorien</span>
              <strong>{fmtNumber((selected.kcal * grams) / 100)} kcal</strong>
            </div>
            <div className="row-between" style={{ fontSize: 13.5, marginTop: 5 }}>
              <span className="muted">Protein / Carbs / Fett</span>
              <strong>
                {fmtNumber((selected.protein * grams) / 100, 1)} / {fmtNumber((selected.carbs * grams) / 100, 1)} /{' '}
                {fmtNumber((selected.fat * grams) / 100, 1)} g
              </strong>
            </div>
          </div>
          <div className="hstack">
            <button className="btn btn-secondary" onClick={() => setSelected(null)}>
              Zurück
            </button>
            <button className="btn btn-primary btn-block" disabled={grams <= 0} onClick={addSelected}>
              Hinzufügen
            </button>
          </div>
        </div>
      )}

      {customMode && (
        <div className="stack-lg">
          <div className="field">
            <label>Name</label>
            <input className="input" placeholder="z. B. Proteinshake" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Kalorien (kcal)</label>
              <input className="input" type="number" inputMode="numeric" value={custom.kcal} onChange={(e) => setCustom({ ...custom, kcal: e.target.value })} />
            </div>
            <div className="field">
              <label>Protein (g)</label>
              <input className="input" type="number" inputMode="decimal" value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} />
            </div>
            <div className="field">
              <label>Kohlenhydrate (g)</label>
              <input className="input" type="number" inputMode="decimal" value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} />
            </div>
            <div className="field">
              <label>Fett (g)</label>
              <input className="input" type="number" inputMode="decimal" value={custom.fat} onChange={(e) => setCustom({ ...custom, fat: e.target.value })} />
            </div>
          </div>
          <div className="hstack">
            <button className="btn btn-secondary" onClick={() => setCustomMode(false)}>
              Zurück
            </button>
            <button className="btn btn-primary btn-block" disabled={!custom.name.trim() || custom.kcal === ''} onClick={addCustom}>
              Hinzufügen
            </button>
          </div>
        </div>
      )}
    </Sheet>
  )
}
