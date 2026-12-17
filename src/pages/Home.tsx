import { useMemo } from 'react'
import { ALLERGEN_EMOJI, ALLERGEN_LABELS, FOODS } from '../data/foods'
import { ALLERGENS } from '../data/types'
import { babyMonths, seededShuffle, suitsAge } from '../lib/baby'
import { ageLabel, relativeDay, todayISO } from '../lib/dates'
import { href } from '../lib/router'
import { allergenStatuses, useStore } from '../store'
import { InstallBanner } from '../components/InstallBanner'
import type { LogSheetInit } from '../components/LogSheet'

export function Home({ openLog }: { openLog: (init?: LogSheetInit) => void }) {
  const { data, stats, triedCount, foodInfo } = useStore()
  const today = todayISO()
  const months = babyMonths(data.baby.birthDate)
  const goal = data.settings.goal
  const pct = Math.min(100, Math.round((triedCount / goal) * 100))

  const suggestions = useMemo(() => {
    const untried = FOODS.filter((f) => !stats.has(f.id) && suitsAge(f, months))
    const shuffled = seededShuffle(untried, today)
    // Iron needs rise at about 6 months, so lead with an iron-rich food when one is left.
    const iron = shuffled.filter((f) => f.ironRich).slice(0, 2)
    const rest = shuffled.filter((f) => !iron.includes(f))
    return [...iron, ...rest].slice(0, 6)
  }, [stats, months, today])

  const allergens = useMemo(
    () => allergenStatuses(data.entries, foodInfo, data.settings.allergenReminderDays, ALLERGENS, today),
    [data.entries, foodInfo, data.settings.allergenReminderDays, today],
  )
  const due = allergens.filter((a) => a.due)
  const notStarted = allergens.filter((a) => a.exposures === 0)
  const reacted = allergens.filter((a) => a.reactions > 0)

  const todays = data.entries.filter((e) => e.date === today)
  const recentReactions = data.entries
    .filter((e) => e.reaction !== 'none')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1>{data.baby.name ? `${data.baby.name}'s first bites` : 'First Bites'}</h1>
          {data.baby.birthDate ? (
            <p className="muted">{ageLabel(data.baby.birthDate)}</p>
          ) : (
            <p className="muted">
              <a href={href('/settings')}>Add your baby's birthday</a> to get age-based tips.
            </p>
          )}
        </div>
        <a href={href('/settings')} className="icon-btn" aria-label="Settings">
          ⚙️
        </a>
      </header>

      <InstallBanner variant="banner" />

      {months !== null && months < 6 && (
        <div className="callout info">
          Most babies are ready for solids at about 6 months, and the CDC advises against solids before 4 months. Look for readiness signs: sitting
          up with support, good head control, opening the mouth for food, and swallowing instead of pushing food out.
        </div>
      )}

      <section className="card progress-card">
        <div className="row between">
          <div>
            <div className="big-number">
              {triedCount}
              <span className="muted"> / {goal}</span>
            </div>
            <div className="muted small">foods tried</div>
          </div>
          <button className="btn primary" onClick={() => openLog()}>
            + Log a meal
          </button>
        </div>
        <div className="bar" aria-label={`${pct}% of goal`}>
          <div style={{ width: `${pct}%` }} />
        </div>
        <a className="small" href={href('/foods/checklist')}>
          See the checklist →
        </a>
      </section>

      {reacted.length > 0 && (
        <section className="callout danger">
          <strong>Reaction noted</strong> for {reacted.map((a) => ALLERGEN_LABELS[a.allergen]).join(', ')}. Talk with your pediatrician before offering it
          again.
        </section>
      )}

      <section className="card">
        <div className="row between">
          <h2>Today</h2>
          <a className="small" href={href('/log')}>
            Calendar →
          </a>
        </div>
        {todays.length === 0 ? (
          <p className="muted">Nothing logged yet today.</p>
        ) : (
          <ul className="plain-list">
            {todays.map((e) => {
              const f = foodInfo(e.foodId)
              return (
                <li key={e.id}>
                  <span className="emoji">{f.emoji}</span> {f.name}
                  {e.meal && <span className="muted small"> · {e.meal}</span>}
                  {e.reaction !== 'none' && <span className="badge badge-choke-high">reaction</span>}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="row between">
          <h2>Allergens</h2>
          <a className="small" href={href('/allergens')}>
            All allergens →
          </a>
        </div>
        {due.length > 0 && (
          <>
            <p className="small">Time to offer again (you set {data.settings.allergenReminderDays} days):</p>
            <div className="chips">
              {due.map((a) => (
                <a key={a.allergen} className="chip warn" href={href('/allergens')}>
                  {ALLERGEN_EMOJI[a.allergen]} {ALLERGEN_LABELS[a.allergen]} · {a.daysSinceLast}d
                </a>
              ))}
            </div>
          </>
        )}
        {notStarted.length > 0 ? (
          <>
            <p className="small">Not tried yet:</p>
            <div className="chips">
              {notStarted.map((a) => (
                <a key={a.allergen} className="chip" href={href('/allergens')}>
                  {ALLERGEN_EMOJI[a.allergen]} {ALLERGEN_LABELS[a.allergen]}
                </a>
              ))}
            </div>
          </>
        ) : (
          due.length === 0 && <p className="muted small">All 9 common allergens tried and up to date. 🎉</p>
        )}
      </section>

      {suggestions.length > 0 && (
        <section className="card">
          <h2>Ideas to try next</h2>
          <div className="tiles">
            {suggestions.map((f) => (
              <a key={f.id} className="tile" href={href(`/foods/${f.id}`)}>
                <span className="tile-emoji">{f.emoji}</span>
                <span>{f.name}</span>
                {f.ironRich && <span className="badge badge-iron">Iron</span>}
              </a>
            ))}
          </div>
        </section>
      )}

      {recentReactions.length > 0 && (
        <section className="card">
          <h2>Recent reactions</h2>
          <ul className="plain-list">
            {recentReactions.map((e) => {
              const f = foodInfo(e.foodId)
              return (
                <li key={e.id}>
                  {f.emoji} {f.name} · {relativeDay(e.date)} · {e.reaction === 'yes' ? 'reaction' : 'maybe'}
                  {e.reactionNotes && <div className="muted small">{e.reactionNotes}</div>}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
