import { SERVE_AGES, type Food, type ServeAge } from '../data/types'
import { ageParts } from './dates'

export function babyMonths(birthDate: string | null): number | null {
  return birthDate ? ageParts(birthDate).months : null
}

/** The serving band that applies at this age (largest band <= age), or null before 6 months. */
export function currentBand(months: number | null): ServeAge | null {
  if (months === null || months < 6) return null
  let band: ServeAge = 6
  for (const a of SERVE_AGES) if (a <= months) band = a
  return band
}

export function suitsAge(food: Food, months: number | null): boolean {
  return food.minAgeMonths <= (months ?? 6)
}

/** Deterministic shuffle seeded by a string, so daily suggestions stay stable for the day. */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
