import type {
  DaylogDocument,
  Entry,
  PendingChanges,
  StoredDaylog,
} from '../types'
import { normalizeEntry } from './entry'

export function sameEntry(
  first: Entry | undefined,
  second: Entry | undefined,
): boolean {
  if (!first || !second) return first === second
  const a = normalizeEntry(first)
  const b = normalizeEntry(second)
  return (
    a.mood === b.mood &&
    a.score === b.score &&
    a.problem === b.problem &&
    a.note === b.note &&
    JSON.stringify(a.built) === JSON.stringify(b.built) &&
    JSON.stringify(a.wins) === JSON.stringify(b.wins) &&
    JSON.stringify(a.losses) === JSON.stringify(b.losses)
  )
}

export function verifySavedChanges(
  expected: DaylogDocument,
  actual: DaylogDocument,
  pending: PendingChanges,
): void {
  for (const date of pending.entries) {
    if (!sameEntry(expected.entries[date], actual.entries[date])) {
      throw new Error(
        `Could not verify the saved entry for ${date} in Supabase. Your edits are still kept in this browser. Try saving again.`,
      )
    }
  }
  for (const group of ['reflections', 'drafts'] as const) {
    for (const key of pending[group]) {
      if (expected[group][key] !== actual[group][key]) {
        throw new Error(
          `Could not verify the saved ${group === 'drafts' ? 'recap' : 'reflection'} for ${key} in Supabase. Try saving again.`,
        )
      }
    }
  }
}

function mergeRecords<T>(
  remote: Record<string, T>,
  local: Record<string, T>,
  pending: string[],
): Record<string, T> {
  return {
    ...remote,
    ...Object.fromEntries(pending.map((key) => [key, local[key]])),
  }
}

export function mergeCloud(
  remote: DaylogDocument,
  local: StoredDaylog,
): StoredDaylog {
  return {
    ...local,
    document: {
      entries: mergeRecords(
        remote.entries,
        local.document.entries,
        local.pending.entries,
      ),
      reflections: mergeRecords(
        remote.reflections,
        local.document.reflections,
        local.pending.reflections,
      ),
      drafts: mergeRecords(
        remote.drafts,
        local.document.drafts,
        local.pending.drafts,
      ),
    },
  }
}

// Preserve any changes made since the save started; replace confirmed fields with fetched rows.
export function applySaveReceipt(
  current: StoredDaylog,
  snapshot: StoredDaylog,
  remote: DaylogDocument,
): StoredDaylog {
  const pending: PendingChanges = {
    entries: current.pending.entries.filter(
      (key) =>
        !snapshot.pending.entries.includes(key) ||
        !sameEntry(
          current.document.entries[key],
          snapshot.document.entries[key],
        ),
    ),
    reflections: current.pending.reflections.filter(
      (key) =>
        !snapshot.pending.reflections.includes(key) ||
        current.document.reflections[key] !==
          snapshot.document.reflections[key],
    ),
    drafts: current.pending.drafts.filter(
      (key) =>
        !snapshot.pending.drafts.includes(key) ||
        current.document.drafts[key] !== snapshot.document.drafts[key],
    ),
  }
  return mergeCloud(remote, { ...current, pending })
}
