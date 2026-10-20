import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/store'
import {
  RECIPES, QUICK_SNACKS, HUNGER_TIPS, SNACK_MOODS, EFFORT_LABELS, TAG_LABELS,
} from '../data/recipes'
import type { Recipe, RecipeCategory, RecipeTag, RecipeEffort, MealType, SnackMood, QuickSnack } from '../types'
import {
  recipeNutrition, scaledNutrition, fitsGoal, recipeScore, categoryByTime, fmtAmount,
  ingredientsNutrition, fmtQty, GOAL_FIT_TEXT,
} from '../utils/recipes'
import { fmtNumber, todayKey, GOAL_LABELS } from '../utils/calc'
import { Sheet, Segmented, EmptyState } from '../components/ui'
import {
  IconSearch, IconClock, IconHeart, IconPlus, IconMinus, IconCheck, IconCart, IconChevronRight, IconTrash,
} from '../components/icons'

const CATEGORIES: { value: RecipeCategory; label: string }[] = [
  { value: 'breakfast', label: '🌅 Frühstück' },
  { value: 'dinner', label: '🌙 Abendessen' },
  { value: 'snack', label: '🍎 Snacks' },
]

const CATEGORY_MEAL: Record<RecipeCategory, MealType> = { breakfast: 'breakfast', dinner: 'dinner', snack: 'snack' }

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Frühstück' },
  { value: 'lunch', label: 'Mittag' },
  { value: 'dinner', label: 'Abend' },
  { value: 'snack', label: 'Snack' },
]

type Filter = 'fav' | 'goal' | `effort-${RecipeEffort}` | RecipeTag

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'goal', label: '🎯 Mein Ziel' },
  { id: 'fav', label: '❤️ Favoriten' },
  { id: 'effort-1', label: 'Einfach' },
  { id: 'effort-2', label: 'Mittel' },
  { id: 'effort-3', label: 'Aufwendiger' },
  { id: 'trend', label: '🔥 Social-Media-Trend' },
  { id: 'mealprep', label: 'Meal Prep' },
  { id: 'nocook', label: 'Ohne Kochen' },
  { id: 'veggie', label: 'Vegetarisch' },
  { id: 'lowcarb', label: 'Low Carb' },
]

/** Kalorien & Protein, die heute laut Ziel noch offen sind */
function useTodayBudget() {
  const profile = useStore((s) => s.profile)
  const foodEntries = useStore((s) => s.foodEntries)
  return useMemo(() => {
    const today = todayKey()
    let kcal = 0
    let protein = 0
    for (const e of foodEntries) {
      if (e.date !== today) continue
      kcal += e.kcal
      protein += e.protein
    }
    return {
      kcalLeft: Math.round(profile.calorieTarget - kcal),
      proteinLeft: Math.round(profile.proteinTarget - protein),
      eatenToday: kcal > 0,
    }
  }, [profile, foodEntries])
}

export default function Recipes() {
  const goal = useStore((s) => s.profile.goal)
  const favorites = useStore((s) => s.favoriteRecipes)
  const recipeFocus = useStore((s) => s.recipeFocus)
  const clearRecipeFocus = useStore((s) => s.clearRecipeFocus)
  const { kcalLeft, proteinLeft, eatenToday } = useTodayBudget()

  const [category, setCategory] = useState<RecipeCategory>(() => categoryByTime())
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filter[]>([])
  const [openId, setOpenId] = useState<string | null>(null)

  // Vom Dashboard („Rezept-Tipp“) direkt ein Rezept öffnen
  useEffect(() => {
    if (!recipeFocus) return
    const r = RECIPES.find((x) => x.id === recipeFocus)
    if (r) {
      setCategory(r.category)
      setOpenId(r.id)
    }
    clearRecipeFocus()
  }, [recipeFocus, clearRecipeFocus])

  const budget = kcalLeft > 0 ? kcalLeft : null

  // „Für dich“: passend zu Ziel, Tageszeit und restlichem Kalorienbudget
  const forYou = useMemo(() => {
    const cat = categoryByTime()
    return RECIPES.filter((r) => r.category === cat)
      .map((r) => ({ r, score: recipeScore(r, goal, budget) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.r)
  }, [goal, budget])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const efforts = filters.filter((f) => f.startsWith('effort-')).map((f) => Number(f.slice(7)))
    return RECIPES.filter((r) => r.category === category)
      .filter((r) => q === '' || r.title.toLowerCase().includes(q) || r.ingredients.some((i) => i.label.toLowerCase().includes(q)))
      .filter((r) => efforts.length === 0 || efforts.includes(r.effort))
      .filter((r) =>
        filters.every((f) => {
          if (f.startsWith('effort-')) return true
          if (f === 'fav') return favorites.includes(r.id)
          if (f === 'goal') return fitsGoal(r, goal)
          return r.tags.includes(f as RecipeTag)
        }),
      )
      .sort((a, b) => a.effort - b.effort || a.minutes - b.minutes)
  }, [category, query, filters, favorites, goal])

  const open = RECIPES.find((r) => r.id === openId) ?? null

  function toggleFilter(f: Filter) {
    setFilters((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))
  }

  const timeLabel = { breakfast: 'zum Frühstück', dinner: 'fürs Abendessen', snack: 'für zwischendurch' }[categoryByTime()]

  return (
    <>
      {/* Persönliche Empfehlung */}
      <div className="card-hero">
        <div className="eyebrow" style={{ color: 'var(--accent)' }}>Für dich · {GOAL_LABELS[goal]}</div>
        <p style={{ fontSize: 14, fontWeight: 600, marginTop: 6, lineHeight: 1.4 }}>
          {kcalLeft > 0
            ? <>Heute noch <span style={{ color: 'var(--accent)' }}>{fmtNumber(kcalLeft)} kcal</span>
                {proteinLeft > 0 && <> und <span style={{ color: 'var(--accent)' }}>{fmtNumber(proteinLeft)} g Protein</span></>} offen – das passt {timeLabel}:</>
            : <>Dein Kalorienziel für heute ist erreicht. Leichte Ideen {timeLabel}:</>}
        </p>
        <div className="recipe-rail">
          {(kcalLeft > 0 ? forYou : forYou.slice().sort((a, b) => recipeNutrition(a).kcal - recipeNutrition(b).kcal)).map((r) => {
            const n = recipeNutrition(r)
            return (
              <button key={r.id} className="recipe-tile pressable" onClick={() => setOpenId(r.id)}>
                <span className="r-emoji">{r.emoji}</span>
                <span className="r-title">{r.title}</span>
                <span className="r-meta">{fmtNumber(n.kcal)} kcal · {fmtNumber(n.protein)} g P</span>
                <span className="r-meta">{r.minutes} Min · {EFFORT_LABELS[r.effort]}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <Segmented options={CATEGORIES} value={category} onChange={(c) => setCategory(c)} />
      </div>

      {category === 'snack' && <SnackFinder />}

      <div className="section-title">
        <h2>{category === 'breakfast' ? 'Frühstücks-Rezepte' : category === 'dinner' ? 'Rezepte fürs Abendessen' : 'Snack-Rezepte'}</h2>
        <span className="muted" style={{ fontSize: 13, fontWeight: 600 }}>{list.length}</span>
      </div>

      <div style={{ position: 'relative', marginBottom: 10 }}>
        <IconSearch size={17} style={{ position: 'absolute', left: 13, top: 13, color: 'var(--text-3)' }} />
        <input
          className="input"
          style={{ paddingLeft: 40 }}
          placeholder="Rezept oder Zutat suchen…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="chip-row" style={{ marginBottom: 12 }}>
        {FILTERS.map((f) => (
          <button key={f.id} className={`chip ${filters.includes(f.id) ? 'active' : ''}`} onClick={() => toggleFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="list">
        {list.map((r) => (
          <RecipeRow key={r.id} recipe={r} fits={fitsGoal(r, goal)} fav={favorites.includes(r.id)} onOpen={() => setOpenId(r.id)} />
        ))}
        {list.length === 0 && (
          <EmptyState icon="🍽️" headline="Kein Rezept gefunden" text="Lockere die Filter oder such nach einer anderen Zutat." />
        )}
      </div>

      {category === 'snack' && <HungerTips />}

      <RecipeSheet recipe={open} onClose={() => setOpenId(null)} kcalLeft={eatenToday ? kcalLeft : null} />
    </>
  )
}

// ─── Rezept-Zeile ────────────────────────────────────────────────────────────

function RecipeRow({ recipe, fits, fav, onOpen }: { recipe: Recipe; fits: boolean; fav: boolean; onOpen: () => void }) {
  const n = recipeNutrition(recipe)
  return (
    <button className="list-row pressable recipe-row" onClick={onOpen}>
      <div className="recipe-emoji">{recipe.emoji}</div>
      <div className="grow">
        <div className="title">{recipe.title}</div>
        <div className="sub">
          {recipe.minutes} Min · {EFFORT_LABELS[recipe.effort]}
          {recipe.tags.includes('trend') && ' · 🔥 Trend'}
        </div>
        <div className="recipe-macros">
          <strong>{fmtNumber(n.kcal)}</strong> kcal · <strong>{fmtNumber(n.protein)} g</strong> Protein
          {fits && <span className="badge badge-accent" style={{ marginLeft: 6, padding: '1px 7px' }}>🎯 Dein Ziel</span>}
        </div>
      </div>
      {fav && <IconHeart size={15} style={{ color: 'var(--danger)', fill: 'var(--danger)', flexShrink: 0 }} />}
      <IconChevronRight size={16} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
    </button>
  )
}

// ─── Rezept-Detail ───────────────────────────────────────────────────────────

/** `kcalLeft` nur, wenn heute schon gegessen wurde – sonst ist „passt ins Budget“ trivial */
function RecipeSheet({ recipe, onClose, kcalLeft }: { recipe: Recipe | null; onClose: () => void; kcalLeft: number | null }) {
  const goal = useStore((s) => s.profile.goal)
  const favorites = useStore((s) => s.favoriteRecipes)
  const toggleFavorite = useStore((s) => s.toggleFavoriteRecipe)
  const cooked = useStore((s) => s.cookedRecipes)
  const logRecipe = useStore((s) => s.logRecipe)
  const addToShoppingList = useStore((s) => s.addToShoppingList)
  const pushToast = useStore((s) => s.pushToast)

  const [servings, setServings] = useState(1)
  const [doneSteps, setDoneSteps] = useState<number[]>([])
  const [meal, setMeal] = useState<MealType>('breakfast')
  const [portions, setPortions] = useState(1)

  // Beim Öffnen eines Rezepts zurücksetzen
  useEffect(() => {
    if (!recipe) return
    setServings(recipe.servings)
    setDoneSteps([])
    setMeal(CATEGORY_MEAL[recipe.category])
    setPortions(1)
  }, [recipe])

  if (!recipe) return null
  const per = recipeNutrition(recipe)
  const factor = servings / recipe.servings
  const isFav = favorites.includes(recipe.id)
  const cookedCount = cooked.filter((c) => c.recipeId === recipe.id).length
  const fits = fitsGoal(recipe, goal)
  const logged = scaledNutrition(per, portions)

  function addShopping() {
    if (!recipe) return
    addToShoppingList(
      recipe.ingredients.map((ing) => {
        if (ing.qty !== undefined) return { label: ing.label, qty: Math.round(ing.qty * factor * 100) / 100, unit: ing.unit }
        if (ing.g !== undefined) return { label: ing.label, qty: Math.round(ing.g * factor), unit: 'g' }
        return { label: ing.label }
      }),
      recipe.title,
    )
    pushToast({ kind: 'info', title: 'Auf der Einkaufsliste 🛒', subtitle: `${recipe.ingredients.length} Zutaten für ${servings} ${servings === 1 ? 'Portion' : 'Portionen'}` })
  }

  function log() {
    if (!recipe) return
    logRecipe(
      {
        date: todayKey(),
        meal,
        name: `${recipe.emoji} ${recipe.title}${portions !== 1 ? ` (${fmtNumber(portions, 1)} Port.)` : ''}`,
        grams: logged.grams,
        kcal: logged.kcal,
        protein: logged.protein,
        carbs: logged.carbs,
        fat: logged.fat,
      },
      recipe.id,
    )
    pushToast({ kind: 'info', title: 'Guten Appetit! 🍽️', subtitle: `${fmtNumber(logged.kcal)} kcal · ${fmtNumber(logged.protein)} g Protein eingetragen` })
    onClose()
  }

  return (
    <Sheet open={!!recipe} onClose={onClose} title={recipe.title}>
      <div className="stack-lg">
        <div className="card-row" style={{ alignItems: 'flex-start' }}>
          <div className="recipe-emoji large">{recipe.emoji}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hstack wrap" style={{ gap: 6 }}>
              <span className="badge badge-info">{recipe.source}</span>
              <span className="badge badge-muted">{EFFORT_LABELS[recipe.effort]}</span>
              {cookedCount > 0 && <span className="badge badge-success">{cookedCount}× gekocht</span>}
            </div>
            <div className="hstack" style={{ gap: 5, marginTop: 8, fontSize: 13, color: 'var(--text-2)' }}>
              <IconClock size={14} /> {recipe.minutes} Min{recipe.waitNote ? ` ${recipe.waitNote}` : ''}
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={() => toggleFavorite(recipe.id)}
            aria-label={isFav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
            style={isFav ? { color: 'var(--danger)', borderColor: 'rgba(255,107,107,0.35)' } : undefined}
          >
            <IconHeart size={18} style={isFav ? { fill: 'var(--danger)' } : undefined} />
          </button>
        </div>

        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.5 }}>{recipe.intro}</p>

        {/* Nährwerte pro Portion */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Pro Portion</div>
          <div className="macro-grid">
            <div><strong>{fmtNumber(per.kcal)}</strong><span>kcal</span></div>
            <div><strong>{fmtNumber(per.protein)} g</strong><span>Protein</span></div>
            <div><strong>{fmtNumber(per.carbs)} g</strong><span>Kohlenh.</span></div>
            <div><strong>{fmtNumber(per.fat)} g</strong><span>Fett</span></div>
          </div>
          <div className="stack" style={{ marginTop: 10, gap: 6 }}>
            {fits && <div className="fit-note">🎯 Passt zu deinem Ziel: {GOAL_FIT_TEXT[goal]}</div>}
            {kcalLeft !== null && kcalLeft > 0 && per.kcal <= kcalLeft && (
              <div className="fit-note">✓ Passt in dein heutiges Restbudget ({fmtNumber(kcalLeft)} kcal offen)</div>
            )}
            {kcalLeft !== null && per.kcal > kcalLeft && (
              <div className="fit-note warn">
                Eine Portion liegt über deinem Restbudget ({fmtNumber(Math.max(0, kcalLeft))} kcal offen) – wie wär’s mit einer halben?
              </div>
            )}
          </div>
          {(recipe.tags.filter((t) => t !== 'trend').length > 0) && (
            <div className="hstack wrap" style={{ gap: 6, marginTop: 10 }}>
              {recipe.tags.filter((t) => t !== 'trend').map((t) => (
                <span key={t} className="badge badge-muted">{TAG_LABELS[t]}</span>
              ))}
            </div>
          )}
        </div>

        {/* Zutaten */}
        <div>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <h3>Zutaten</h3>
            <div className="hstack" style={{ gap: 8 }}>
              <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => setServings(Math.max(1, servings - 1))} aria-label="Weniger Portionen">
                <IconMinus size={14} />
              </button>
              <span style={{ fontSize: 13, fontWeight: 700, minWidth: 74, textAlign: 'center' }}>
                {servings} {servings === 1 ? 'Portion' : 'Portionen'}
              </span>
              <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => setServings(Math.min(12, servings + 1))} aria-label="Mehr Portionen">
                <IconPlus size={14} />
              </button>
            </div>
          </div>
          <div className="ingredient-list">
            {recipe.ingredients.map((ing, i) => {
              const amount = fmtAmount(ing, factor)
              return (
                <div key={i} className="ingredient-row">
                  <span className="amt">{amount}</span>
                  <span className={amount ? '' : 'muted'}>{ing.label}</span>
                </div>
              )
            })}
          </div>
          <button className="btn btn-secondary btn-sm btn-block" style={{ marginTop: 10 }} onClick={addShopping}>
            <IconCart size={15} /> Auf die Einkaufsliste
          </button>
        </div>

        {/* Zubereitung */}
        <div>
          <h3 style={{ marginBottom: 4 }}>Zubereitung</h3>
          <p className="tiny" style={{ marginBottom: 10 }}>Tippe einen Schritt an, um ihn abzuhaken.</p>
          <div className="stack" style={{ gap: 8 }}>
            {recipe.steps.map((step, i) => {
              const done = doneSteps.includes(i)
              return (
                <button
                  key={i}
                  className={`step-row ${done ? 'done' : ''}`}
                  onClick={() => setDoneSteps(done ? doneSteps.filter((x) => x !== i) : [...doneSteps, i])}
                >
                  <span className="step-num">{done ? <IconCheck size={13} strokeWidth={3} /> : i + 1}</span>
                  <span className="step-text">{step}</span>
                </button>
              )
            })}
          </div>
        </div>

        {recipe.tip && (
          <div className="tip-box">
            <strong>💡 Profi-Tipp</strong>
            <p>{recipe.tip}</p>
          </div>
        )}

        {/* Eintragen */}
        <div className="card" style={{ borderColor: 'var(--accent-border)' }}>
          <h3>Gegessen? Direkt eintragen</h3>
          <p className="tiny" style={{ marginTop: 3, marginBottom: 12 }}>Landet heute in deinem Ernährungstagebuch.</p>
          <Segmented options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
          <div className="chip-row" style={{ marginTop: 10 }}>
            {[0.5, 1, 1.5, 2].map((p) => (
              <button key={p} className={`chip ${portions === p ? 'active' : ''}`} onClick={() => setPortions(p)}>
                {fmtNumber(p, 1)} {p === 1 ? 'Portion' : 'Portionen'}
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 12 }} onClick={log}>
            Eintragen · {fmtNumber(logged.kcal)} kcal
          </button>
        </div>
      </div>
    </Sheet>
  )
}

// ─── Snack-Finder ────────────────────────────────────────────────────────────

function SnackFinder() {
  const addFoodEntry = useStore((s) => s.addFoodEntry)
  const pushToast = useStore((s) => s.pushToast)
  const [mood, setMood] = useState<SnackMood>('sweet')

  const snacks = QUICK_SNACKS.filter((q) => q.moods.includes(mood))

  function logSnack(q: QuickSnack) {
    const n = ingredientsNutrition(q.ingredients)
    addFoodEntry({
      date: todayKey(),
      meal: 'snack',
      name: `${q.emoji} ${q.name}`,
      grams: Math.round(n.grams),
      kcal: Math.round(n.kcal),
      protein: Math.round(n.protein * 10) / 10,
      carbs: Math.round(n.carbs * 10) / 10,
      fat: Math.round(n.fat * 10) / 10,
    })
    pushToast({ kind: 'info', title: `${q.name} eingetragen`, subtitle: `${fmtNumber(n.kcal)} kcal · ${fmtNumber(n.protein)} g Protein` })
  }

  return (
    <>
      <div className="section-title">
        <h2>Hunger zwischendurch?</h2>
      </div>
      <p className="muted" style={{ marginTop: -6, marginBottom: 10 }}>Worauf hast du gerade Lust? Ein Tipp auf + trägt den Snack ein.</p>
      <div className="chip-row" style={{ marginBottom: 10 }}>
        {SNACK_MOODS.map((m) => (
          <button key={m.id} className={`chip ${mood === m.id ? 'active' : ''}`} onClick={() => setMood(m.id)}>
            {m.emoji} {m.label}
          </button>
        ))}
      </div>
      <div className="list">
        {snacks.map((q) => {
          const n = ingredientsNutrition(q.ingredients)
          return (
            <div key={q.id} className="list-row">
              <div className="recipe-emoji small">{q.emoji}</div>
              <div className="grow">
                <div className="title">{q.name}</div>
                <div className="sub">{fmtNumber(n.kcal)} kcal · {fmtNumber(n.protein)} g Protein</div>
                <div className="snack-note">{q.note}</div>
              </div>
              <button className="icon-btn" onClick={() => logSnack(q)} aria-label={`${q.name} eintragen`}>
                <IconPlus size={17} />
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ─── Heißhunger-Tipps ────────────────────────────────────────────────────────

function HungerTips() {
  const [all, setAll] = useState(false)
  const tips = all ? HUNGER_TIPS : HUNGER_TIPS.slice(0, 4)
  return (
    <>
      <div className="section-title">
        <h2>Tipps gegen Heißhunger</h2>
      </div>
      <div className="list">
        {tips.map((t) => (
          <div key={t.title} className="list-row" style={{ alignItems: 'flex-start' }}>
            <span style={{ fontSize: 22, lineHeight: 1.2 }}>{t.emoji}</span>
            <div className="grow">
              <div style={{ fontWeight: 700, fontSize: 14 }}>{t.title}</div>
              <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 3, lineHeight: 1.45 }}>{t.text}</p>
            </div>
          </div>
        ))}
        {!all && (
          <button className="btn btn-ghost btn-sm btn-block" onClick={() => setAll(true)}>
            Alle {HUNGER_TIPS.length} Tipps anzeigen
          </button>
        )}
      </div>
    </>
  )
}

// ─── Einkaufsliste ───────────────────────────────────────────────────────────

export function ShoppingListSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useStore((s) => s.shoppingList)
  const toggle = useStore((s) => s.toggleShoppingItem)
  const removeDone = useStore((s) => s.removeDoneShopping)
  const clear = useStore((s) => s.clearShoppingList)

  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done))
  const doneCount = items.filter((x) => x.done).length

  return (
    <Sheet open={open} onClose={onClose} title="Einkaufsliste">
      {items.length === 0 ? (
        <EmptyState icon="🛒" headline="Noch leer" text="Öffne ein Rezept und tippe auf „Auf die Einkaufsliste“ – gleiche Zutaten werden automatisch zusammengerechnet." />
      ) : (
        <div className="stack-lg">
          <div className="list">
            {sorted.map((it) => (
              <button key={it.id} className={`list-row pressable shop-row ${it.done ? 'done' : ''}`} onClick={() => toggle(it.id)}>
                <span className="shop-check">{it.done && <IconCheck size={13} strokeWidth={3} />}</span>
                <div className="grow">
                  <div className="title">
                    {it.qty !== undefined && <span style={{ color: 'var(--accent)' }}>{fmtQty(it.qty)}{it.unit ? ` ${it.unit}` : ''} </span>}
                    {it.label}
                  </div>
                  <div className="sub">{it.recipes.join(', ')}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="hstack">
            <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} disabled={doneCount === 0} onClick={removeDone}>
              <IconCheck size={14} /> Abgehakte weg
            </button>
            <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={clear}>
              <IconTrash size={14} /> Liste leeren
            </button>
          </div>
        </div>
      )}
    </Sheet>
  )
}
