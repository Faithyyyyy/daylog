import type { DatedEntry, Entries } from '../types'
import { hasContent, normalizeEntry } from './entry'
import { dateKey, getWeekDays, monthKey } from './dates'
export function loggedEntries(entries: Entries): DatedEntry[] {
  return Object.entries(entries)
    .filter(([, entry]) => hasContent(entry))
    .map(([date, entry]) => ({ date, entry: normalizeEntry(entry) }))
    .sort((a, b) => b.date.localeCompare(a.date))
}
export function monthEntries(entries: Entries, date: Date): DatedEntry[] {
  return loggedEntries(entries).filter((item) =>
    item.date.startsWith(monthKey(date)),
  )
}
export function weekEntries(entries: Entries, date: Date): DatedEntry[] {
  const days = new Set(getWeekDays(date).map(dateKey))
  return loggedEntries(entries).filter((item) => days.has(item.date))
}
export function filterHistory(
  entries: Entries,
  month: string,
  query: string,
): DatedEntry[] {
  const search = query.trim().toLocaleLowerCase()
  return loggedEntries(entries).filter(({ date, entry }) => {
    const text = [
      entry.note,
      entry.problem,
      ...entry.built,
      ...entry.wins,
      ...entry.losses,
    ]
      .join(' ')
      .toLocaleLowerCase()
    return (
      (!month || date.startsWith(month)) &&
      (!search || text.includes(search) || date.includes(search))
    )
  })
}
