import { useMemo, useState } from 'react'
import { FOODS } from '../data/foods'
import { todayISO } from '../lib/dates'
import { useStore, type Liked, type MealSlot, type Reaction } from '../store'
import { MildReactionNote, SevereReactionCallout } from './ReactionHelp'

export interface LogSheetInit {
  foodIds?: string[]
  date?: string
}

const LIKES: { v: Liked; label: string; emoji: string }[] = [
  { v: 'loved', label: 'Loved', emoji: '😍' },
  { v: 'liked', label: 'Liked', emoji: '🙂' },
  { v: 'unsure', label: 'Unsure', emoji: '😐' },
  { v: 'disliked', label: 'Not a fan', emoji: '😖' },
]

const MEALS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']

interface Row {
  foodId: string
  liked?: Liked
  reaction: Reaction
  reactionNotes: string
}

export function LogSheet({ init, onClose }: { init: LogSheetInit; onClose: () => void }) {
  const { data, addEntries, foodInfo, stats } = useStore()
  const [date, setDate] = useState(init.date ?? todayISO())
  const [meal, setMeal] = useState<MealSlot | undefined>(guessMeal())
  const [rows, setRows] = useState<Row[]>((init.foodIds ?? []).map((id) => ({ foodId: id, reaction: 'none', reactionNotes: '' })))
  const [notes, setNotes] = useState('')
  const [q, setQ] = useState('')

  const allFoods = useMemo(
    () => [
      ...FOODS.map((f) => ({ id: f.id, name: f.name, emoji: f.emoji })),
      ...data.customFoods.map((c) => ({ id: c.id, name: c.name, emoji: c.emoji })),
    ],
    [data.customFoods],
  )

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    const chosen = new Set(rows.map((r) => r.foodId))
    return allFoods.filter((f) => !chosen.has(f.id) && f.name.toLowerCase().includes(s)).slice(0, 8)
  }, [q, allFoods, rows])

  const addFood = (id: string) => {
    setRows((r) => [...r, { foodId: id, reaction: 'none', reactionNotes: '' }])
    setQ('')
  }

  const setRow = (i: number, patch: Partial<Row>) => setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)))

  const save = () => {
    if (!rows.length) return
    addEntries(
      rows.map((r) => ({
        date,
        foodId: r.foodId,
        meal,
        liked: r.liked,
        reaction: r.reaction,
        reactionNotes: r.reaction !== 'none' && r.reactionNotes.trim() ? r.reactionNotes.trim() : undefined,
        notes: notes.trim() || undefined,
      })),
    )
    onClose()
  }

  const anyReaction = rows.some((r) => r.reaction !== 'none')

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Log a meal" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>Log a meal</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="row gap">
          <label className="field grow">
            <span>Date</span>
            <input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value || todayISO())} />
          </label>
        </div>
        <div className="chips" role="group" aria-label="Meal">
          {MEALS.map((m) => (
            <button key={m} className={`chip ${meal === m ? 'on' : ''}`} onClick={() => setMeal(meal === m ? undefined : m)}>
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Add foods</span>
          <input
            type="search"
            placeholder="Search foods (e.g. avocado)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus={!rows.length}
          />
        </label>
        {matches.length > 0 && (
          <ul className="picker">
            {matches.map((f) => (
              <li key={f.id}>
                <button onClick={() => addFood(f.id)}>
                  <span className="emoji">{f.emoji}</span> {f.name}
                  {!stats.has(f.id) && <span className="new-tag">New</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {q.trim() && !matches.length && <p className="muted small">No match. You can add your own foods in Settings.</p>}

        {rows.map((r, i) => {
          const info = foodInfo(r.foodId)
          return (
            <div key={r.foodId} className="log-row">
              <div className="row between">
                <strong>
                  <span className="emoji">{info.emoji}</span> {info.name}
                  {!stats.has(r.foodId) && <span className="new-tag">First time</span>}
                </strong>
                <button className="link-btn" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </div>
              <div className="likes" role="group" aria-label={`How did they like ${info.name}?`}>
                {LIKES.map((l) => (
                  <button
                    key={l.v}
                    className={`like ${r.liked === l.v ? 'on' : ''}`}
                    onClick={() => setRow(i, { liked: r.liked === l.v ? undefined : l.v })}
                    title={l.label}
                  >
                    <span aria-hidden>{l.emoji}</span>
                    <small>{l.label}</small>
                  </button>
                ))}
              </div>
              <div className="chips" role="group" aria-label="Reaction">
                <span className="muted small">Reaction?</span>
                {(['none', 'possible', 'yes'] as Reaction[]).map((v) => (
                  <button key={v} className={`chip ${r.reaction === v ? (v === 'none' ? 'on' : 'warn') : ''}`} onClick={() => setRow(i, { reaction: v })}>
                    {v === 'none' ? 'None' : v === 'possible' ? 'Maybe' : 'Yes'}
                  </button>
                ))}
              </div>
              {r.reaction !== 'none' && (
                <input
                  type="text"
                  placeholder="What did you notice? (rash, vomiting, timing...)"
                  value={r.reactionNotes}
                  onChange={(e) => setRow(i, { reactionNotes: e.target.value })}
                />
              )}
            </div>
          )
        })}

        {anyReaction && (
          <>
            <MildReactionNote />
            <SevereReactionCallout compact />
          </>
        )}

        <label className="field">
          <span>Notes (optional)</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How it was served, how much they ate..." />
        </label>

        <button className="btn primary block" disabled={!rows.length} onClick={save}>
          Save {rows.length > 1 ? `${rows.length} foods` : rows.length ? '1 food' : ''}
        </button>
      </div>
    </div>
  )
}

function guessMeal(): MealSlot {
  const h = new Date().getHours()
  if (h < 10) return 'breakfast'
  if (h < 14) return 'lunch'
  if (h < 17) return 'snack'
  return 'dinner'
}
