import { useMemo, useState } from 'react'
import type { LogSheetInit } from '../components/LogSheet'
import { ALLERGEN_EMOJI, FOOD_BY_ID, MEALS } from '../data/foods'
import { babyMonths } from '../lib/baby'
import { href } from '../lib/router'
import { useStore } from '../store'

type Mode = 'all' | 'tried' | 'one-new'

export function Meals({ openLog }: { openLog: (init?: LogSheetInit) => void }) {
  const { data, stats } = useStore()
  const months = babyMonths(data.baby.birthDate)
  const [mode, setMode] = useState<Mode>('all')
  const [ageOnly, setAgeOnly] = useState(months !== null)

  const list = useMemo(() => {
    return MEALS.map((m) => {
      const untried = m.foods.filter((id) => !stats.has(id))
      const allergens = [...new Set(m.foods.flatMap((id) => FOOD_BY_ID[id]?.allergens ?? []))]
      return { m, untried, allergens }
    }).filter(({ m, untried }) => {
      if (ageOnly && months !== null && m.minAgeMonths > months) return false
      if (mode === 'tried' && untried.length) return false
      if (mode === 'one-new' && untried.length !== 1) return false
      return true
    })
  }, [mode, ageOnly, months, stats])

  return (
    <div className="page">
      <header className="page-head">
        <h1>Meal ideas</h1>
      </header>
      <div className="seg" role="tablist">
        {(
          [
            ['all', 'All'],
            ['tried', 'Only tried foods'],
            ['one-new', '1 new food'],
          ] as [Mode, string][]
        ).map(([v, label]) => (
          <button key={v} role="tab" aria-selected={mode === v} className={mode === v ? 'on' : ''} onClick={() => setMode(v)}>
            {label}
          </button>
        ))}
      </div>
      {months !== null && (
        <div className="chips">
          <button className={`chip ${ageOnly ? 'on' : ''}`} onClick={() => setAgeOnly(!ageOnly)}>
            OK for {months} mo
          </button>
        </div>
      )}
      <p className="muted small">
        "1 new food" meals pair one new food with foods your baby already eats, so you can tell what caused any reaction.
      </p>

      <ul className="meal-list">
        {list.map(({ m, untried, allergens }) => (
          <li key={m.id} className="card">
            <div className="row between">
              <h2>
                {m.emoji} {m.name}
              </h2>
              <span className="muted small">{m.minAgeMonths}+ mo</span>
            </div>
            <div className="chips">
              {m.foods
                .filter((id) => FOOD_BY_ID[id])
                .map((id) => (
                  <a key={id} href={href(`/foods/${id}`)} className={`chip ${stats.has(id) ? 'on' : ''}`}>
                    {FOOD_BY_ID[id].emoji} {FOOD_BY_ID[id].name}
                    {!stats.has(id) && <span className="new-tag">new</span>}
                  </a>
                ))}
            </div>
            <p>{m.how}</p>
            <div className="row between">
              <span className="small muted">{allergens.length ? `Contains: ${allergens.map((a) => ALLERGEN_EMOJI[a]).join(' ')}` : ''}</span>
              <button className="btn small-btn" onClick={() => openLog({ foodIds: m.foods.filter((id) => FOOD_BY_ID[id]) })}>
                Log this meal
              </button>
            </div>
            {untried.length > 1 && <p className="small warn-text">Has {untried.length} foods your baby hasn't tried. Consider introducing them one at a time first.</p>}
          </li>
        ))}
        {!list.length && <li className="muted">No meals match. Try "All".</li>}
      </ul>
    </div>
  )
}
