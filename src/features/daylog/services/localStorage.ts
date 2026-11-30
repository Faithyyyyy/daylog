import type { Entry, StoredDaylog } from '../types'
export function emptyStore(): StoredDaylog {
  return {
    version: 1,
    document: { entries: {}, reflections: {}, drafts: {} },
    pending: { entries: [], reflections: [], drafts: [] },
  }
}
function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Entry
  return (
    (entry.mood === null ||
      (Number.isInteger(entry.mood) && entry.mood! >= 0 && entry.mood! <= 4)) &&
    (entry.score === null ||
      (Number.isInteger(entry.score) &&
        entry.score! >= 1 &&
        entry.score! <= 5)) &&
    ['built', 'wins', 'losses'].every(
      (key) =>
        Array.isArray(entry[key as keyof Entry]) &&
        (entry[key as keyof Entry] as unknown[]).every(
          (item) => typeof item === 'string',
        ),
    ) &&
    typeof entry.problem === 'string' &&
    typeof entry.note === 'string'
  )
}
export function loadLocalStore(storageKey: string): StoredDaylog {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return emptyStore()
  const parsed = JSON.parse(raw) as StoredDaylog
  if (parsed.version !== 1 || !parsed.document || !parsed.pending)
    throw new Error('This browser’s saved Daylog data could not be read.')
  const { entries, reflections, drafts } = parsed.document
  if (
    !entries ||
    !reflections ||
    !drafts ||
    !Object.values(entries).every(isEntry) ||
    ![reflections, drafts].every((group) =>
      Object.values(group).every((value) => typeof value === 'string'),
    ) ||
    !['entries', 'reflections', 'drafts'].every((group) =>
      Array.isArray(parsed.pending[group as keyof typeof parsed.pending]),
    ) ||
    !Object.values(parsed.pending).every(
      (value) =>
        Array.isArray(value) && value.every((key) => typeof key === 'string'),
    )
  ) {
    throw new Error('This browser’s saved Daylog data could not be read.')
  }
  return parsed
}
export function saveLocalStore(storageKey: string, store: StoredDaylog) {
  localStorage.setItem(storageKey, JSON.stringify(store))
}
