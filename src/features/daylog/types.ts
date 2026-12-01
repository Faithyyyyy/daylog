export type View = 'today' | 'week' | 'recap' | 'history'
export interface Entry {
  mood: number | null
  score: number | null
  built: string[]
  wins: string[]
  losses: string[]
  problem: string
  note: string
}
export type Entries = Record<string, Entry>
export type UpdateEntry = <K extends keyof Entry>(
  field: K,
  value: Entry[K],
) => void
export interface DaylogDocument {
  entries: Entries
  reflections: Record<string, string>
  drafts: Record<string, string>
}
export interface PendingChanges {
  entries: string[]
  reflections: string[]
  drafts: string[]
}
export interface StoredDaylog {
  version: 1
  document: DaylogDocument
  pending: PendingChanges
}
export interface DatedEntry {
  date: string
  entry: Entry
}

export interface CloudSaveReceipt {
  document: DaylogDocument
  verifiedAt: string
}
