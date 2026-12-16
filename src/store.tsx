import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FOOD_BY_ID } from './data/foods'
import type { Allergen } from './data/types'
import { daysBetween, todayISO } from './lib/dates'

// ---------- Saved data (lives in this browser's localStorage only) ----------

export type Liked = 'loved' | 'liked' | 'unsure' | 'disliked'
export type Reaction = 'none' | 'possible' | 'yes'
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface LogEntry {
  id: string
  date: string // YYYY-MM-DD (local)
  foodId: string // guide id, or "custom:<id>"
  meal?: MealSlot
  liked?: Liked
  reaction: Reaction
  reactionNotes?: string
  notes?: string
  createdAt: string
}

export interface CustomFood {
  id: string // "custom:<id>"
  name: string
  emoji: string
  allergens: Allergen[]
}

export interface Settings {
  goal: number
  /** User-chosen days before an introduced allergen is flagged as "due" again. */
  allergenReminderDays: number
  lastBackupAt: string | null
  disclaimerAccepted: boolean
}

export interface AppData {
  version: 1
  baby: { name: string; birthDate: string | null }
  entries: LogEntry[]
  customFoods: CustomFood[]
  settings: Settings
}

const STORAGE_KEY = 'first-bites:v1'

export const DEFAULT_DATA: AppData = {
  version: 1,
  baby: { name: '', birthDate: null },
  entries: [],
  customFoods: [],
  settings: { goal: 100, allergenReminderDays: 7, lastBackupAt: null, disclaimerAccepted: false },
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_DATA
    return normalize(JSON.parse(raw))
  } catch {
    return DEFAULT_DATA
  }
}

/** Fill in any missing fields so older or hand-edited backups still load. */
export function normalize(input: unknown): AppData {
  if (!input || typeof input !== 'object') throw new Error('Not a First Bites backup file.')
  const d = input as Partial<AppData>
  if (d.version !== 1 || !Array.isArray(d.entries)) throw new Error('Not a First Bites backup file.')
  return {
    version: 1,
    baby: { ...DEFAULT_DATA.baby, ...(d.baby ?? {}) },
    entries: d.entries.filter((e) => e && typeof e.foodId === 'string' && typeof e.date === 'string'),
    customFoods: Array.isArray(d.customFoods) ? d.customFoods : [],
    settings: { ...DEFAULT_DATA.settings, ...(d.settings ?? {}) },
  }
}

export function newId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// ---------- Derived views ----------

export interface FoodName {
  id: string
  name: string
  emoji: string
  allergens: Allergen[]
  custom: boolean
}

export interface FoodStats {
  count: number
  first: string
  last: string
  lastLiked?: Liked
  reactions: number
}

interface Store {
  data: AppData
  update: (fn: (d: AppData) => AppData) => void
  addEntries: (entries: Omit<LogEntry, 'id' | 'createdAt'>[]) => void
  updateEntry: (id: string, patch: Partial<LogEntry>) => void
  deleteEntry: (id: string) => void
  replaceAll: (d: AppData) => void
  foodInfo: (id: string) => FoodName
  stats: Map<string, FoodStats>
  triedCount: number
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      setSaveError(null)
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e))
    }
  }, [data])

  // Ask the browser not to evict our data. Granted at the browser's discretion.
  useEffect(() => {
    navigator.storage?.persist?.().catch(() => undefined)
  }, [])

  // Keep two open tabs in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setData(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), [])

  const addEntries = useCallback((entries: Omit<LogEntry, 'id' | 'createdAt'>[]) => {
    const now = new Date().toISOString()
    setData((d) => ({ ...d, entries: [...d.entries, ...entries.map((e) => ({ ...e, id: newId(), createdAt: now }))] }))
  }, [])

  const updateEntry = useCallback((id: string, patch: Partial<LogEntry>) => {
    setData((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) }))
  }, [])

  const deleteEntry = useCallback((id: string) => {
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }))
  }, [])

  const replaceAll = useCallback((d: AppData) => setData(d), [])

  const customById = useMemo(() => new Map(data.customFoods.map((c) => [c.id, c])), [data.customFoods])

  const foodInfo = useCallback(
    (id: string): FoodName => {
      const f = FOOD_BY_ID[id]
      if (f) return { id, name: f.name, emoji: f.emoji, allergens: f.allergens, custom: false }
      const c = customById.get(id)
      if (c) return { id, name: c.name, emoji: c.emoji, allergens: c.allergens, custom: true }
      return { id, name: 'Removed food', emoji: '❔', allergens: [], custom: true }
    },
    [customById],
  )

  const stats = useMemo(() => {
    const m = new Map<string, FoodStats>()
    const sorted = [...data.entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    for (const e of sorted) {
      const s = m.get(e.foodId)
      const reacted = e.reaction !== 'none' ? 1 : 0
      if (!s) m.set(e.foodId, { count: 1, first: e.date, last: e.date, lastLiked: e.liked, reactions: reacted })
      else {
        s.count += 1
        s.last = e.date
        if (e.liked) s.lastLiked = e.liked
        s.reactions += reacted
      }
    }
    return m
  }, [data.entries])

  const value: Store = {
    data,
    update,
    addEntries,
    updateEntry,
    deleteEntry,
    replaceAll,
    foodInfo,
    stats,
    triedCount: stats.size,
  }

  return (
    <Ctx.Provider value={value}>
      {saveError && (
        <div className="save-error" role="alert">
          Couldn't save on this device ({saveError}). Export a backup from Settings.
        </div>
      )}
      {children}
    </Ctx.Provider>
  )
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}

// ---------- Allergen tracking ----------

export interface AllergenStatus {
  allergen: Allergen
  exposures: number
  first?: string
  last?: string
  reactions: number
  daysSinceLast?: number
  due: boolean
}

export function allergenStatuses(
  entries: LogEntry[],
  foodInfo: (id: string) => FoodName,
  reminderDays: number,
  allergens: readonly Allergen[],
  today: string = todayISO(),
): AllergenStatus[] {
  return allergens.map((a) => {
    const hits = entries.filter((e) => foodInfo(e.foodId).allergens.includes(a)).sort((x, y) => x.date.localeCompare(y.date))
    const first = hits[0]?.date
    const last = hits.at(-1)?.date
    const daysSinceLast = last ? daysBetween(last, today) : undefined
    const reactions = hits.filter((e) => e.reaction !== 'none').length
    return {
      allergen: a,
      exposures: hits.length,
      first,
      last,
      reactions,
      daysSinceLast,
      due: daysSinceLast !== undefined && reactions === 0 && daysSinceLast >= reminderDays,
    }
  })
}
