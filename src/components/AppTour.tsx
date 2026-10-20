import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/store'
import type { Screen } from '../types'

// ─── Interaktive App-Tour ────────────────────────────────────────────────────
// Spotlight-Overlay: dunkelt die App ab, hebt das jeweilige Element hervor
// und erklärt es. Läuft automatisch nach dem Onboarding, jederzeit neu
// startbar unter Mehr → App-Tour.

interface TourStep {
  screen: Screen
  selector?: string // ohne Selector: zentrierte Info-Karte
  emoji: string
  title: string
  text: string
}

const STEPS: TourStep[] = [
  {
    screen: 'dashboard',
    emoji: '👋',
    title: 'Willkommen bei IRONPULSE!',
    text: 'Kurze Tour gefällig? In einer Minute weißt du, was wo ist und wie alles funktioniert. Du kannst jederzeit überspringen.',
  },
  {
    screen: 'dashboard',
    selector: '.card-hero',
    emoji: '⚡',
    title: 'Spruch des Tages',
    text: 'Jeden Tag wartet hier ein neuer Motivationsspruch auf dich – der Extra-Push vor dem Training.',
  },
  {
    screen: 'dashboard',
    selector: '.quest-card',
    emoji: '🎯',
    title: 'Tages-Quests',
    text: 'Drei kleine Aufgaben pro Tag. Alle drei geschafft? Dann wartet die Belohnungs-Truhe! Schon 2 Quests halten deine Streak am Leben – auch an trainingsfreien Tagen.',
  },
  {
    screen: 'dashboard',
    selector: '.coins-pill',
    emoji: '🪙',
    title: 'Deine Coins',
    text: 'Mit Workouts, Quests und Erfolgen verdienst du Coins. Ein Tipp hierauf öffnet den Shop: Streak-Schutz und neue Farb-Themes für die ganze App.',
  },
  {
    screen: 'dashboard',
    selector: '.tour-streak',
    emoji: '🔥',
    title: 'Deine Streak',
    text: 'Zeigt, wie viele Tage du in Folge dranbleibst. Der Streak-Schutz 🛡️ aus dem Shop springt automatisch ein, wenn du mal einen Tag verpasst.',
  },
  {
    screen: 'dashboard',
    selector: '.tour-start-workout',
    emoji: '🏋️',
    title: 'Workout starten',
    text: 'Ein Tipp und los geht’s: Sätze eintragen, abhaken – der Pausen-Timer startet automatisch. Neue Bestleistungen erkennt die App sofort und feiert sie mit dir. 🏆',
  },
  {
    screen: 'dashboard',
    selector: '[aria-label="Mehr & Einstellungen"]',
    emoji: '🧰',
    title: 'Mehr & Tools',
    text: 'Hinter dem Zahnrad: BMI-, Kalorienbedarf- und Scheiben-Rechner, HIIT-Timer, Stoppuhr, dein Profil, Backups – und der Neustart dieser Tour.',
  },
  {
    screen: 'dashboard',
    selector: '[data-tour="tab-workout"]',
    emoji: '📋',
    title: 'Der Training-Tab',
    text: 'Fertige Trainingspläne (Push/Pull/Legs, Ganzkörper u. v. m.), dein eigener Plan-Builder und dein kompletter Workout-Verlauf mit Kalender.',
  },
  {
    screen: 'dashboard',
    selector: '[data-tour="tab-exercises"]',
    emoji: '📚',
    title: 'Die Übungs-Bibliothek',
    text: 'Über 70 Übungen mit Schritt-für-Schritt-Anleitung, Profi-Tipps und deinen persönlichen Bestwerten samt Verlaufs-Chart.',
  },
  {
    screen: 'dashboard',
    selector: '[data-tour="tab-progress"]',
    emoji: '📈',
    title: 'Dein Fortschritt',
    text: 'Statistiken, Gewichtsverlauf, Körpermaße, Level, 32 Erfolge und monatliche Saison-Abzeichen – hier siehst du schwarz auf weiß, wie stark du wirst.',
  },
  {
    screen: 'nutrition',
    selector: '.scan-topbar-btn',
    emoji: '📸',
    title: 'Essen per Foto tracken',
    text: 'Das Highlight im Ernährungs-Tab: Fotografiere dein Essen – die KI erkennt es und trägt Kalorien & Makros automatisch ein. Klassische Suche gibt es natürlich auch.',
  },
  {
    screen: 'nutrition',
    selector: '.tour-recipes-switch',
    emoji: '👨‍🍳',
    title: 'Rezepte & Snack-Ideen',
    text: 'Hier wechselst du zu über 50 erprobten Rezepten und Snack-Ideen – Frühstück, Abendessen und Snacks, vom 3-Minuten-Snack bis zum Wochenend-Projekt. Die App zeigt dir, was zu deinem Ziel und deinen restlichen Kalorien passt, und trägt Gekochtes mit einem Tipp ein.',
  },
  {
    screen: 'nutrition',
    emoji: '💪',
    title: 'Das war die Tour!',
    text: 'Du findest sie jederzeit wieder unter Mehr → App-Tour starten. Und jetzt: viel Spaß beim Training!',
  },
]

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

export default function AppTour() {
  const tourStep = useStore((s) => s.tourStep)
  const setTourStep = useStore((s) => s.setTourStep)
  const endTour = useStore((s) => s.endTour)
  const screen = useStore((s) => s.screen)
  const setScreen = useStore((s) => s.setScreen)
  const [rect, setRect] = useState<Rect | null>(null)

  const step = tourStep !== null ? STEPS[tourStep] : null

  // Zum richtigen Screen wechseln
  useEffect(() => {
    if (step && screen !== step.screen) setScreen(step.screen)
  }, [step, screen, setScreen])

  // Ziel-Element finden & vermessen (mit Retries, bis der Screen gerendert ist)
  useEffect(() => {
    if (!step) return
    if (!step.selector) {
      setRect(null)
      return
    }
    let tries = 0
    let cancelled = false
    const measure = () => {
      if (cancelled) return
      const el = document.querySelector(step.selector!)
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'auto' })
        const r = el.getBoundingClientRect()
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
      } else if (tries++ < 15) {
        setTimeout(measure, 100)
      } else {
        setRect(null) // Element nicht gefunden → zentrierte Karte
      }
    }
    setRect(null)
    const t = setTimeout(measure, 150)
    const onResize = () => measure()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      clearTimeout(t)
      window.removeEventListener('resize', onResize)
    }
  }, [step])

  if (tourStep === null || !step) return null

  const isLast = tourStep === STEPS.length - 1
  const pad = 7
  const vh = window.innerHeight

  // Karte über oder unter dem Spotlight platzieren
  const cardBelow = !rect || rect.top + rect.height / 2 < vh / 2
  const cardStyle: CSSProperties = rect
    ? cardBelow
      ? { top: Math.min(rect.top + rect.height + pad + 14, vh - 260), left: 16, right: 16 }
      : { bottom: vh - rect.top + pad + 14, left: 16, right: 16 }
    : { top: '50%', left: 16, right: 16, transform: 'translateY(-50%)' }

  return createPortal(
    <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="App-Tour">
      {rect ? (
        <div
          className="tour-spotlight"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
          }}
        />
      ) : (
        <div className="tour-dim" />
      )}

      <div className="tour-card" style={cardStyle}>
        <div className="hstack" style={{ gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 26 }}>{step.emoji}</span>
          <h3 style={{ fontSize: 16 }}>{step.title}</h3>
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.5 }}>{step.text}</p>
        <div className="row-between" style={{ marginTop: 14 }}>
          <span className="tiny" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {tourStep + 1}/{STEPS.length}
          </span>
          <div className="hstack" style={{ gap: 8 }}>
            {!isLast && (
              <button className="btn btn-ghost btn-sm" onClick={endTour}>
                Überspringen
              </button>
            )}
            {tourStep > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={() => setTourStep(tourStep - 1)}>
                Zurück
              </button>
            )}
            <button
              className="btn btn-primary btn-sm"
              onClick={() => (isLast ? endTour() : setTourStep(tourStep + 1))}
            >
              {isLast ? 'Los geht’s! 💪' : tourStep === 0 ? 'Tour starten' : 'Weiter'}
            </button>
          </div>
        </div>
        {/* Fortschritts-Punkte */}
        <div className="tour-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={`dot ${i === tourStep ? 'active' : i < tourStep ? 'done' : ''}`} />
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
