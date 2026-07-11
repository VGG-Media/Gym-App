import { useEffect } from 'react'
import { useStore } from './store/store'
import type { Screen } from './types'
import { ToastHost } from './components/ui'
import {
  IconHome, IconDumbbell, IconLibrary, IconChart, IconApple,
} from './components/icons'
import Dashboard from './screens/Dashboard'
import WorkoutScreen from './screens/WorkoutScreen'
import LiveWorkout from './screens/LiveWorkout'
import WorkoutSummaryScreen from './screens/WorkoutSummary'
import Exercises from './screens/Exercises'
import Progress from './screens/Progress'
import Nutrition from './screens/Nutrition'
import More from './screens/More'
import Onboarding from './screens/Onboarding'

const TABS: { id: Screen; label: string; icon: typeof IconHome }[] = [
  { id: 'dashboard', label: 'Home', icon: IconHome },
  { id: 'workout', label: 'Training', icon: IconDumbbell },
  { id: 'exercises', label: 'Übungen', icon: IconLibrary },
  { id: 'progress', label: 'Fortschritt', icon: IconChart },
  { id: 'nutrition', label: 'Ernährung', icon: IconApple },
]

export default function App() {
  const screen = useStore((s) => s.screen)
  const setScreen = useStore((s) => s.setScreen)
  const onboarded = useStore((s) => s.profile.onboarded)
  const activeWorkoutId = useStore((s) => s.activeWorkout?.id ?? null)
  const hasSummary = useStore((s) => s.lastSummary !== null)
  const activeTheme = useStore((s) => s.activeTheme)
  const syncRewards = useStore((s) => s.syncRewards)

  // Bei jedem Ansichtswechsel nach oben scrollen
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, activeWorkoutId, hasSummary, onboarded])

  // Freigeschaltetes Theme anwenden
  useEffect(() => {
    if (activeTheme && activeTheme !== 'volt') {
      document.documentElement.dataset.theme = activeTheme
    } else {
      delete document.documentElement.dataset.theme
    }
  }, [activeTheme])

  // Beim App-Start: Quests/Challenges nachziehen & Streak-Schutz einsetzen
  useEffect(() => {
    if (onboarded) syncRewards()
  }, [onboarded, syncRewards])

  const mode = !onboarded ? 'onboarding' : hasSummary ? 'summary' : activeWorkoutId ? 'live' : 'tabs'

  return (
    <div className="app-shell">
      {mode === 'onboarding' && <Onboarding />}
      {mode === 'summary' && <WorkoutSummaryScreen />}
      {mode === 'live' && <LiveWorkout />}
      {mode === 'tabs' && (
        <>
          {screen === 'dashboard' && <Dashboard />}
          {screen === 'workout' && <WorkoutScreen />}
          {screen === 'exercises' && <Exercises />}
          {screen === 'progress' && <Progress />}
          {screen === 'nutrition' && <Nutrition />}
          {screen === 'more' && <More />}

          <nav className="tabbar">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  className={screen === t.id ? 'active' : ''}
                  onClick={() => setScreen(t.id)}
                  aria-label={t.label}
                >
                  <Icon size={22} strokeWidth={screen === t.id ? 2.4 : 2} />
                  {t.label}
                </button>
              )
            })}
          </nav>
        </>
      )}
      {mode !== 'onboarding' && <ToastHost />}
    </div>
  )
}
