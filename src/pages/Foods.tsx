import { useMemo } from 'react'
import { AllergenBadge, ChokingBadge, IronBadge } from '../components/Badges'
import { ALLERGEN_LABELS, CATEGORY_LABELS, FOODS } from '../data/foods'
import { ALLERGENS, CATEGORIES, type Allergen, type Category } from '../data/types'
import { babyMonths, suitsAge } from '../lib/baby'
import { href } from '../lib/router'
import { useStore } from '../store'

export interface FoodFilters {
  q: string
  category: Category | 'all'
  allergen: Allergen | 'any' | 'none' | 'all'
  ironOnly: boolean
  tried: 'all' | 'tried' | 'untried'
  ageOnly: boolean
}

export const DEFAULT_FILTERS: FoodFilters = { q: '', category: 'all', allergen: 'all', ironOnly: false, tried: 'all', ageOnly: false }

const LIKE_EMOJI = { loved: '😍', liked: '🙂', unsure: '😐', disliked: '😖' } as const

export function Foods({ filters, setFilters, checklist }: { filters: FoodFilters; setFilters: (f: FoodFilters) => void; checklist: boolean }) {
  const { data, stats, triedCount } = useStore()
  const months = babyMonths(data.baby.birthDate)
  const set = (patch: Partial<FoodFilters>) => setFilters({ ...filters, ...patch })

  const list = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    return FOODS.filter((f) => {
      if (q && !f.name.toLowerCase().includes(q) && !f.id.includes(q)) return false
      if (filters.category !== 'all' && f.category !== filters.category) return false
      if (filters.allergen === 'any' && !f.allergens.length) return false
      if (filters.allergen === 'none' && f.allergens.length) return false
      if (filters.allergen !== 'all' && filters.allergen !== 'any' && filters.allergen !== 'none' && !f.allergens.includes(filters.allergen)) return false
      if (filters.ironOnly && !f.ironRich) return false
      if (filters.tried === 'tried' && !stats.has(f.id)) return false
      if (filters.tried === 'untried' && stats.has(f.id)) return false
      if (filters.ageOnly && !suitsAge(f, months)) return false
      return true
    })
  }, [filters, stats, months])

  return (
    <div className="page">
      <header className="page-head">
        <h1>Foods</h1>
        <div className="seg" role="tablist">
          <a role="tab" aria-selected={!checklist} className={!checklist ? 'on' : ''} href={href('/foods')}>
            Guide
          </a>
          <a role="tab" aria-selected={checklist} className={checklist ? 'on' : ''} href={href('/foods/checklist')}>
            Checklist
          </a>
        </div>
      </header>

      <input type="search" className="search" placeholder={`Search ${FOODS.length} foods`} value={filters.q} onChange={(e) => set({ q: e.target.value })} />

      <div className="filters">
        <select value={filters.category} onChange={(e) => set({ category: e.target.value as FoodFilters['category'] })} aria-label="Category">
          <option value="all">All types</option>
          {CATEGORIES.filter((c) => FOODS.some((f) => f.category === c)).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <select value={filters.allergen} onChange={(e) => set({ allergen: e.target.value as FoodFilters['allergen'] })} aria-label="Allergens">
          <option value="all">Any allergens</option>
          <option value="any">Common allergens only</option>
          <option value="none">No common allergens</option>
          {ALLERGENS.map((a) => (
            <option key={a} value={a}>
              Contains {ALLERGEN_LABELS[a].toLowerCase()}
            </option>
          ))}
        </select>
        <select value={filters.tried} onChange={(e) => set({ tried: e.target.value as FoodFilters['tried'] })} aria-label="Tried">
          <option value="all">Tried & not tried</option>
          <option value="untried">Not tried yet</option>
          <option value="tried">Already tried</option>
        </select>
      </div>
      <div className="chips">
        <button className={`chip ${filters.ironOnly ? 'on' : ''}`} onClick={() => set({ ironOnly: !filters.ironOnly })}>
          Iron-rich
        </button>
        {months !== null && (
          <button className={`chip ${filters.ageOnly ? 'on' : ''}`} onClick={() => set({ ageOnly: !filters.ageOnly })}>
            OK for {months} mo
          </button>
        )}
        {JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS) && (
          <button className="chip" onClick={() => setFilters(DEFAULT_FILTERS)}>
            Clear filters
          </button>
        )}
      </div>

      {checklist ? (
        <>
          <p className="muted small">
            {triedCount} of {data.settings.goal} tried. Tap a food to open it.
          </p>
          <div className="checklist">
            {list.map((f) => {
              const s = stats.get(f.id)
              return (
                <a key={f.id} href={href(`/foods/${f.id}`)} className={`check-tile ${s ? 'done' : ''}`}>
                  <span className="tile-emoji">{f.emoji}</span>
                  <span className="check-name">{f.name}</span>
                  {s && <span className="check-mark">✓</span>}
                </a>
              )
            })}
          </div>
        </>
      ) : (
        <ul className="food-list">
          {list.map((f) => {
            const s = stats.get(f.id)
            return (
              <li key={f.id}>
                <a href={href(`/foods/${f.id}`)}>
                  <span className="list-emoji">{f.emoji}</span>
                  <span className="grow">
                    <span className="food-name">
                      {f.name}
                      {f.minAgeMonths > 6 && <span className="muted small"> · {f.minAgeMonths}+ mo</span>}
                    </span>
                    <span className="badges">
                      {f.allergens.map((a) => (
                        <AllergenBadge key={a} a={a} />
                      ))}
                      {f.ironRich && <IronBadge />}
                      {f.chokingRisk !== 'low' && <ChokingBadge risk={f.chokingRisk} short />}
                    </span>
                  </span>
                  {s ? (
                    <span className="tried" title={`Tried ${s.count}x`}>
                      {s.lastLiked ? LIKE_EMOJI[s.lastLiked] : '✓'} <small>{s.count}×</small>
                    </span>
                  ) : null}
                </a>
              </li>
            )
          })}
          {!list.length && <li className="muted">No foods match these filters.</li>}
        </ul>
      )}
    </div>
  )
}
