import type { Entry } from '../types'
export const createEmptyEntry = (): Entry => ({
  mood: null,
  score: null,
  built: [],
  wins: [],
  losses: [],
  problem: '',
  note: '',
})
export function hasContent(entry: Entry) {
  return (
    entry.mood !== null ||
    entry.score !== null ||
    nonEmptyItems(entry.built).length > 0 ||
    nonEmptyItems(entry.wins).length > 0 ||
    nonEmptyItems(entry.losses).length > 0 ||
    Boolean(entry.problem.trim()) ||
    Boolean(entry.note.trim())
  )
}

export function nonEmptyItems(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean)
}

// Keep line breaks while editing; discard blank list lines at display/save boundaries.
export function normalizeEntry(entry: Entry): Entry {
  return {
    ...entry,
    built: nonEmptyItems(entry.built),
    wins: nonEmptyItems(entry.wins),
    losses: nonEmptyItems(entry.losses),
  }
}
