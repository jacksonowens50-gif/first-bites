import { useState } from 'react'
import { LogSheet, type LogSheetInit } from './components/LogSheet'
import { SOURCES } from './data/sources'
import { href, useRoute } from './lib/router'
import { Allergens } from './pages/Allergens'
import { FoodDetail } from './pages/FoodDetail'
import { DEFAULT_FILTERS, Foods, type FoodFilters } from './pages/Foods'
import { Home } from './pages/Home'
import { Log } from './pages/Log'
import { Meals } from './pages/Meals'
import { Settings } from './pages/Settings'
import { useStore } from './store'

const TABS = [
  { path: '', label: 'Home', icon: '🏠' },
  { path: 'foods', label: 'Foods', icon: '🥑' },
  { path: 'log', label: 'Log', icon: '📅' },
  { path: 'allergens', label: 'Allergens', icon: '🥜' },
  { path: 'meals', label: 'Meals', icon: '🍽️' },
]

export default function App() {
  const route = useRoute()
  const { data, update } = useStore()
  const [sheet, setSheet] = useState<LogSheetInit | null>(null)
  const [filters, setFilters] = useState<FoodFilters>(DEFAULT_FILTERS)
  const openLog = (init: LogSheetInit = {}) => setSheet(init)

  const [section, sub] = route
  let page
  switch (section) {
    case 'foods':
      page =
        sub && sub !== 'checklist' ? (
          <FoodDetail key={sub} id={sub} openLog={openLog} />
        ) : (
          <Foods filters={filters} setFilters={setFilters} checklist={sub === 'checklist'} />
        )
      break
    case 'log':
      page = <Log openLog={openLog} />
      break
    case 'allergens':
      page = <Allergens openLog={openLog} />
      break
    case 'meals':
      page = <Meals openLog={openLog} />
      break
    case 'settings':
      page = <Settings />
      break
    default:
      page = <Home openLog={openLog} />
  }

  return (
    <>
      <main>{page}</main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <a key={t.label} href={href(`/${t.path}`)} className={(section ?? '') === t.path ? 'on' : ''}>
            <span aria-hidden>{t.icon}</span>
            <small>{t.label}</small>
          </a>
        ))}
      </nav>

      {sheet && <LogSheet init={sheet} onClose={() => setSheet(null)} />}

      {!data.settings.disclaimerAccepted && (
        <div className="sheet-backdrop">
          <div className="sheet" role="dialog" aria-label="Before you start">
            <h2>Welcome to First Bites 🌱</h2>
            <p>A free food guide and tracker for your baby's first foods. A few things to know:</p>
            <ul>
              <li>
                The food guide is written from public guidance by the{' '}
                <a href={SOURCES['cdc-solids'].url} target="_blank" rel="noreferrer">
                  CDC
                </a>
                ,{' '}
                <a href={SOURCES['aap-allergens'].url} target="_blank" rel="noreferrer">
                  AAP
                </a>{' '}
                and{' '}
                <a href={SOURCES['fda-fish'].url} target="_blank" rel="noreferrer">
                  FDA
                </a>
                . It's general information, not medical advice.
              </li>
              <li>Talk with your pediatrician before starting solids, and first if your baby has severe eczema or any food allergy.</li>
              <li>Always seat your baby upright and stay with them while they eat. Learn infant choking first aid.</li>
              <li>Your log stays on this phone only. Export a backup from Settings now and then.</li>
            </ul>
            <button className="btn primary block" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, disclaimerAccepted: true } }))}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
