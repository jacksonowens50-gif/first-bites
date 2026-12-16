import { useMemo, useState } from 'react'
import type { LogSheetInit } from '../components/LogSheet'
import { fromISO, prettyDate, toISO, todayISO } from '../lib/dates'
import { href } from '../lib/router'
import { useStore, type LogEntry, type Liked } from '../store'

const LIKE_EMOJI: Record<Liked, string> = { loved: '😍', liked: '🙂', unsure: '😐', disliked: '😖' }
const MEAL_ORDER = ['breakfast', 'lunch', 'snack', 'dinner', undefined] as const

export function Log({ openLog }: { openLog: (init?: LogSheetInit) => void }) {
  const { data, foodInfo, deleteEntry, updateEntry } = useStore()
  const today = todayISO()
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => {
    const d = fromISO(today)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [editing, setEditing] = useState<string | null>(null)

  const byDay = useMemo(() => {
    const m = new Map<string, LogEntry[]>()
    for (const e of data.entries) {
      const list = m.get(e.date)
      if (list) list.push(e)
      else m.set(e.date, [e])
    }
    return m
  }, [data.entries])

  // Days where a food appeared for the very first time.
  const firstDays = useMemo(() => {
    const seen = new Set<string>()
    const out = new Set<string>()
    for (const e of [...data.entries].sort((a, b) => a.date.localeCompare(b.date))) {
      if (!seen.has(e.foodId)) {
        seen.add(e.foodId)
        out.add(e.date)
      }
    }
    return out
  }, [data.entries])

  const cells = useMemo(() => {
    const first = new Date(month)
    const startPad = first.getDay()
    const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const out: (string | null)[] = Array(startPad).fill(null)
    for (let d = 1; d <= daysIn; d++) out.push(toISO(new Date(month.getFullYear(), month.getMonth(), d)))
    return out
  }, [month])

  const dayEntries = [...(byDay.get(selected) ?? [])].sort(
    (a, b) => MEAL_ORDER.indexOf(a.meal) - MEAL_ORDER.indexOf(b.meal) || a.createdAt.localeCompare(b.createdAt),
  )

  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))

  return (
    <div className="page">
      <header className="page-head">
        <h1>Log</h1>
        <button className="btn primary" onClick={() => openLog({ date: selected })}>
          + Add
        </button>
      </header>

      <section className="card calendar">
        <div className="row between">
          <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
            ‹
          </button>
          <strong>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
          <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month">
            ›
          </button>
        </div>
        <div className="cal-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="cal-dow">
              {d}
            </div>
          ))}
          {cells.map((iso, i) => {
            if (!iso) return <div key={`p${i}`} />
            const list = byDay.get(iso)
            const reaction = list?.some((e) => e.reaction !== 'none')
            return (
              <button
                key={iso}
                className={`cal-day ${iso === selected ? 'sel' : ''} ${iso === today ? 'today' : ''} ${list ? 'has' : ''}`}
                onClick={() => setSelected(iso)}
                disabled={iso > today}
              >
                <span>{fromISO(iso).getDate()}</span>
                {list && <span className={`dot ${reaction ? 'red' : firstDays.has(iso) ? 'gold' : ''}`} />}
              </button>
            )
          })}
        </div>
        <p className="muted small legend">
          <span className="dot" /> logged <span className="dot gold" /> new food <span className="dot red" /> reaction
        </p>
      </section>

      <section className="card">
        <h2>{prettyDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
        {dayEntries.length === 0 && <p className="muted">Nothing logged.</p>}
        <ul className="entry-list">
          {dayEntries.map((e) => {
            const f = foodInfo(e.foodId)
            const isEditing = editing === e.id
            return (
              <li key={e.id} className={e.reaction !== 'none' ? 'reacted' : ''}>
                <div className="row between">
                  <a href={f.custom ? undefined : href(`/foods/${e.foodId}`)} className="entry-food">
                    <span className="emoji">{f.emoji}</span> {f.name}
                    {e.liked && <span title={e.liked}> {LIKE_EMOJI[e.liked]}</span>}
                  </a>
                  <span className="muted small">{e.meal ?? ''}</span>
                </div>
                {e.reaction !== 'none' && (
                  <div className="small danger-text">
                    {e.reaction === 'yes' ? 'Reaction' : 'Possible reaction'}
                    {e.reactionNotes ? `: ${e.reactionNotes}` : ''}
                  </div>
                )}
                {e.notes && <div className="muted small">{e.notes}</div>}
                {isEditing ? (
                  <div className="edit-box">
                    <div className="chips">
                      {(['loved', 'liked', 'unsure', 'disliked'] as Liked[]).map((l) => (
                        <button key={l} className={`chip ${e.liked === l ? 'on' : ''}`} onClick={() => updateEntry(e.id, { liked: e.liked === l ? undefined : l })}>
                          {LIKE_EMOJI[l]} {l}
                        </button>
                      ))}
                    </div>
                    <div className="chips">
                      {(['none', 'possible', 'yes'] as const).map((r) => (
                        <button key={r} className={`chip ${e.reaction === r ? (r === 'none' ? 'on' : 'warn') : ''}`} onClick={() => updateEntry(e.id, { reaction: r })}>
                          {r === 'none' ? 'No reaction' : r === 'possible' ? 'Maybe reaction' : 'Reaction'}
                        </button>
                      ))}
                    </div>
                    {e.reaction !== 'none' && (
                      <input
                        type="text"
                        placeholder="What did you notice?"
                        defaultValue={e.reactionNotes ?? ''}
                        onBlur={(ev) => updateEntry(e.id, { reactionNotes: ev.target.value.trim() || undefined })}
                      />
                    )}
                    <textarea
                      rows={2}
                      placeholder="Notes"
                      defaultValue={e.notes ?? ''}
                      onBlur={(ev) => updateEntry(e.id, { notes: ev.target.value.trim() || undefined })}
                    />
                    <div className="row between">
                      <button
                        className="link-btn danger-text"
                        onClick={() => {
                          if (confirm(`Delete ${f.name} from this day?`)) deleteEntry(e.id)
                        }}
                      >
                        Delete
                      </button>
                      <button className="btn" onClick={() => setEditing(null)}>
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="link-btn small" onClick={() => setEditing(e.id)}>
                    Edit
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
