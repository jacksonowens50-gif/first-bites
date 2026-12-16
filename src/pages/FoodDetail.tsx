import { useState } from 'react'
import { AllergenBadge, ChokingBadge, IronBadge } from '../components/Badges'
import type { LogSheetInit } from '../components/LogSheet'
import { CATEGORY_LABELS, FOOD_BY_ID } from '../data/foods'
import { SOURCES } from '../data/sources'
import type { ServeAge } from '../data/types'
import { babyMonths, currentBand } from '../lib/baby'
import { relativeDay } from '../lib/dates'
import { href } from '../lib/router'
import { useStore } from '../store'

function ageName(a: ServeAge): string {
  return a >= 12 ? `${a / 12 === Math.floor(a / 12) ? `${a / 12} yr` : `${a} mo`}+` : `${a} mo+`
}

export function FoodDetail({ id, openLog }: { id: string; openLog: (init?: LogSheetInit) => void }) {
  const food = FOOD_BY_ID[id]
  const { data, stats } = useStore()
  const months = babyMonths(data.baby.birthDate)
  const band = currentBand(months)
  // Default tab: the band that fits the baby now, else the first one.
  const fit = food ? ([...food.serve].reverse().find((s) => band !== null && s.age <= band)?.age ?? food.serve[0]?.age) : undefined
  const [tab, setTab] = useState<ServeAge | undefined>(fit)

  if (!food) {
    return (
      <div className="page">
        <p>That food isn't in the guide.</p>
        <a href={href('/foods')}>← All foods</a>
      </div>
    )
  }

  const s = stats.get(food.id)
  const step = food.serve.find((x) => x.age === tab) ?? food.serve[0]
  const reactions = data.entries.filter((e) => e.foodId === food.id && e.reaction !== 'none')

  return (
    <div className="page">
      <a className="back" href={href('/foods')} onClick={(e) => {
        if (history.length > 1) {
          e.preventDefault()
          history.back()
        }
      }}>
        ← Foods
      </a>
      <header className="detail-head">
        <span className="detail-emoji">{food.emoji}</span>
        <div>
          <h1>{food.name}</h1>
          <p className="muted small">
            {CATEGORY_LABELS[food.category]} · from {food.minAgeMonths} months
          </p>
        </div>
      </header>
      <div className="badges">
        {food.allergens.map((a) => (
          <AllergenBadge key={a} a={a} />
        ))}
        {food.ironRich && <IronBadge />}
        <ChokingBadge risk={food.chokingRisk} />
      </div>

      {months !== null && months < food.minAgeMonths && (
        <div className="callout warn">Not yet: this food is for {food.minAgeMonths} months and up.</div>
      )}

      <section className="card">
        <div className="row between">
          <div>
            {s ? (
              <>
                <strong>Tried {s.count}×</strong>
                <div className="muted small">
                  First {relativeDay(s.first)} · last {relativeDay(s.last)}
                </div>
              </>
            ) : (
              <strong>Not tried yet</strong>
            )}
          </div>
          <button className="btn primary" onClick={() => openLog({ foodIds: [food.id] })}>
            + Log
          </button>
        </div>
        {reactions.length > 0 && (
          <div className="callout danger small">
            Reaction logged {reactions.length}× (last {relativeDay(reactions.at(-1)!.date)}). Talk with your pediatrician before offering it again.
          </div>
        )}
      </section>

      <p className="lead">{food.summary}</p>

      <section className="card">
        <h2>How to serve</h2>
        <div className="seg" role="tablist">
          {food.serve.map((x) => (
            <button key={x.age} role="tab" aria-selected={x.age === step.age} className={x.age === step.age ? 'on' : ''} onClick={() => setTab(x.age)}>
              {ageName(x.age)}
              {x.age === fit && band !== null ? ' •' : ''}
            </button>
          ))}
        </div>
        <ServeText text={step.how} />
        {band !== null && <p className="muted small">• marks the stage that fits your baby's age now.</p>}
      </section>

      <section className="card">
        <h2>Choking</h2>
        <p>{food.choking}</p>
        <p className="muted small">
          Always seat your baby upright and stay with them while they eat. Pieces should be no bigger than ½ inch for small bites, and never
          coin-shaped rounds.
        </p>
      </section>

      {food.allergyNotes && (
        <section className="card">
          <h2>{food.allergens.length ? 'Allergy' : 'Good to know'}</h2>
          <p>{food.allergyNotes}</p>
          {food.allergens.length > 0 && (
            <a className="small" href={href('/allergens')}>
              Introducing allergens →
            </a>
          )}
        </section>
      )}

      <section className="card">
        <h2>Nutrition</h2>
        <p>{food.nutrition}</p>
        {food.tips && food.tips.length > 0 && (
          <>
            <h3>Tips</h3>
            <ul>
              {food.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      {food.pairsWith.length > 0 && (
        <section className="card">
          <h2>Pairs well with</h2>
          <div className="chips">
            {food.pairsWith
              .filter((p) => FOOD_BY_ID[p])
              .map((p) => (
                <a key={p} className="chip" href={href(`/foods/${p}`)}>
                  {FOOD_BY_ID[p].emoji} {FOOD_BY_ID[p].name}
                </a>
              ))}
          </div>
        </section>
      )}

      <section className="sources">
        <h3>Sources</h3>
        <ul>
          {food.sources
            .filter((sid) => SOURCES[sid])
            .map((sid) => (
              <li key={sid}>
                <a href={SOURCES[sid].url} target="_blank" rel="noreferrer">
                  {SOURCES[sid].org}: {SOURCES[sid].title}
                </a>
              </li>
            ))}
        </ul>
        <p className="muted small">General information, not medical advice. Check with your pediatrician, especially for babies with eczema, allergies, or feeding difficulties.</p>
      </section>
    </div>
  )
}

/** Render "Spoon: ... Finger food: ..." as labelled lines when present. */
function ServeText({ text }: { text: string }) {
  const parts = text.split(/(?=\b(?:Spoon|Finger food|Finger foods|Self-feed|Self-feeding|Spoon-fed|Puree|Mash):)/)
  if (parts.length < 2) return <p>{text}</p>
  return (
    <div className="serve-parts">
      {parts.map((p) => {
        const m = p.match(/^([^:]+):\s*(.*)$/s)
        return m ? (
          <p key={p}>
            <strong>{m[1]}:</strong> {m[2].trim()}
          </p>
        ) : (
          <p key={p}>{p.trim()}</p>
        )
      })}
    </div>
  )
}
