// Dates are stored as local calendar days, "YYYY-MM-DD", never as UTC timestamps,
// so a meal logged at 11pm stays on the right day.

export function todayISO(): string {
  return toISO(new Date())
}

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function daysBetween(fromIso: string, toIso: string): number {
  const ms = fromISO(toIso).getTime() - fromISO(fromIso).getTime()
  return Math.round(ms / 86_400_000)
}

/** Whole months (and leftover days) between birth and `on`. */
export function ageParts(birthIso: string, onIso: string = todayISO()): { months: number; days: number } {
  const b = fromISO(birthIso)
  const t = fromISO(onIso)
  let months = (t.getFullYear() - b.getFullYear()) * 12 + (t.getMonth() - b.getMonth())
  if (t.getDate() < b.getDate()) months -= 1
  const anchor = new Date(b.getFullYear(), b.getMonth() + months, b.getDate())
  const days = Math.round((t.getTime() - anchor.getTime()) / 86_400_000)
  return { months: Math.max(0, months), days: Math.max(0, days) }
}

export function ageLabel(birthIso: string, onIso?: string): string {
  const { months, days } = ageParts(birthIso, onIso)
  if (months < 1) return `${days} day${days === 1 ? '' : 's'} old`
  if (months < 24) {
    const weeks = Math.floor(days / 7)
    return `${months} month${months === 1 ? '' : 's'}${weeks ? `, ${weeks} week${weeks === 1 ? '' : 's'}` : ''}`
  }
  const years = Math.floor(months / 12)
  const rem = months % 12
  return `${years} year${years === 1 ? '' : 's'}${rem ? `, ${rem} month${rem === 1 ? '' : 's'}` : ''}`
}

export function prettyDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }): string {
  return fromISO(iso).toLocaleDateString(undefined, opts)
}

export function relativeDay(iso: string, today: string = todayISO()): string {
  const diff = daysBetween(iso, today)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff > 1 && diff < 7) return `${diff} days ago`
  return prettyDate(iso, { month: 'short', day: 'numeric', year: diff > 300 ? 'numeric' : undefined })
}
