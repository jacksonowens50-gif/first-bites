import { useMemo } from 'react'
import type { LogSheetInit } from '../components/LogSheet'
import { MildReactionNote, SevereReactionCallout } from '../components/ReactionHelp'
import { ALLERGEN_EMOJI, ALLERGEN_LABELS, FOODS } from '../data/foods'
import { SOURCES } from '../data/sources'
import { ALLERGENS, type Allergen } from '../data/types'
import { relativeDay, todayISO } from '../lib/dates'
import { href } from '../lib/router'
import { allergenStatuses, useStore, type FoodStats } from '../store'

const DEFAULT_FOOD: Record<Allergen, string> = {
  milk: 'yogurt',
  egg: 'egg',
  peanut: 'peanut-butter',
  'tree-nut': 'almond-butter',
  wheat: 'pasta',
  soy: 'tofu',
  fish: 'salmon',
  shellfish: 'shrimp',
  sesame: 'tahini',
}

/** The food this family uses most for an allergen, else a sensible default. */
function pickFood(a: Allergen, ids: string[], stats: Map<string, FoodStats>): string {
  const used = ids.filter((id) => stats.has(id)).sort((x, y) => stats.get(y)!.count - stats.get(x)!.count)
  return used[0] ?? (ids.includes(DEFAULT_FOOD[a]) ? DEFAULT_FOOD[a] : ids[0])
}

export function Allergens({ openLog }: { openLog: (init?: LogSheetInit) => void }) {
  const { data, foodInfo, stats } = useStore()
  const statuses = useMemo(
    () => allergenStatuses(data.entries, foodInfo, data.settings.allergenReminderDays, ALLERGENS, todayISO()),
    [data.entries, foodInfo, data.settings.allergenReminderDays],
  )
  const tried = statuses.filter((s) => s.exposures > 0).length

  return (
    <div className="page">
      <header className="page-head">
        <h1>Allergens</h1>
        <span className="muted">{tried} / 9 tried</span>
      </header>

      <details className="card guide" open={tried === 0}>
        <summary>
          <strong>How to introduce allergens</strong>
        </summary>
        <ul>
          <li>Delaying allergenic foods doesn't prevent allergies. Once your baby is eating a few first foods without trouble (around 6 months), start offering them.</li>
          <li>Start with a small taste, then offer more over time if there's no reaction.</li>
          <li>
            Once a food goes well, <strong>keep it in the diet regularly</strong>. AAP's examples: about 2 teaspoons of peanut butter (thinned), or about ⅓ of a
            well-cooked egg. AAP doesn't set an exact number of servings a week, so ask your pediatrician. The app reminds you after{' '}
            {data.settings.allergenReminderDays} days (<a href={href('/settings')}>change</a>).
          </li>
          <li>
            Introduce one new food at a time. The <a href={SOURCES['cdc-solids'].url} target="_blank" rel="noreferrer">CDC</a> suggests waiting 3 to 5 days
            between new foods; the <a href={SOURCES['aap-allergens'].url} target="_blank" rel="noreferrer">AAP</a> says at least a day.
          </li>
          <li>
            <strong>Talk with your pediatrician first</strong> if your baby has severe, persistent eczema, or has had an allergic reaction to any food
            (especially egg). They are at higher risk of peanut allergy.
          </li>
          <li>Never give whole or chopped nuts or spoonfuls of nut butter. Thin nut butters or mix them into other foods.</li>
        </ul>
        <MildReactionNote />
        <SevereReactionCallout />
      </details>

      <ul className="allergen-list">
        {statuses.map((s) => {
          const foods = FOODS.filter((f) => f.allergens.includes(s.allergen))
          const state = s.reactions > 0 ? 'reacted' : s.exposures === 0 ? 'new' : s.due ? 'due' : 'ok'
          return (
            <li key={s.allergen} className={`card allergen ${state}`}>
              <div className="row between">
                <h2>
                  {ALLERGEN_EMOJI[s.allergen]} {ALLERGEN_LABELS[s.allergen]}
                </h2>
                <span className={`status status-${state}`}>
                  {state === 'reacted' ? 'Reaction noted' : state === 'new' ? 'Not tried' : state === 'due' ? 'Offer again' : 'Up to date'}
                </span>
              </div>
              {s.exposures > 0 ? (
                <p className="small">
                  Offered {s.exposures}× · first {relativeDay(s.first!)} · last {relativeDay(s.last!)}
                  {s.reactions > 0 && <span className="danger-text"> · {s.reactions} reaction log{s.reactions > 1 ? 's' : ''}</span>}
                </p>
              ) : (
                <p className="small muted">Not offered yet.</p>
              )}
              {state === 'reacted' && <p className="small danger-text">Talk with your pediatrician before offering foods with {ALLERGEN_LABELS[s.allergen].toLowerCase()} again.</p>}
              <div className="chips">
                {foods.map((f) => (
                  <a key={f.id} className={`chip ${stats.has(f.id) ? 'on' : ''}`} href={href(`/foods/${f.id}`)}>
                    {f.emoji} {f.name}
                  </a>
                ))}
              </div>
              {state !== 'reacted' && (
                <button className="btn small-btn" onClick={() => openLog({ foodIds: [pickFood(s.allergen, foods.map((f) => f.id), stats)] })}>
                  + Log {ALLERGEN_LABELS[s.allergen].toLowerCase()}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <p className="muted small">
        Coconut isn't on the FDA's tree nut list (<a href={SOURCES['fda-allergen-faq'].url} target="_blank" rel="noreferrer">FDA</a>), so it isn't tracked
        here. Some children still react to it.
      </p>
    </div>
  )
}
