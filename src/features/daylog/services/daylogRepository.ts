import { supabase } from '../../../lib/supabase'
import { normalizeEntry } from '../utils/entry'
import { verifySavedChanges } from '../utils/sync'
import type {
  CloudSaveReceipt,
  DaylogDocument,
  Entry,
  PendingChanges,
} from '../types'
type EntryRow = Entry & { entry_date: string }
function database() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}
function explainError(error: { code?: string; message: string }): Error {
  if (error.code === 'PGRST205' || error.code === '42P01')
    return new Error(
      'Daylog tables are not set up yet. Run the SQL migration in your Supabase SQL Editor, then retry.',
    )
  return new Error(error.message)
}
async function loadRows<T>(
  table: string,
  userId: string,
  orderColumn: string,
): Promise<T[]> {
  const rows: T[] = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await database()
      .from(table)
      .select('*')
      .eq('user_id', userId)
      .order(orderColumn)
      .range(offset, offset + pageSize - 1)
    if (error) throw explainError(error)
    rows.push(...(data as T[]))
    if (data.length < pageSize) return rows
  }
}
export async function loadDaylog(userId: string): Promise<DaylogDocument> {
  const [entries, reflections, drafts] = await Promise.all([
    loadRows<EntryRow>('daylog_entries', userId, 'entry_date'),
    loadRows<{ week_start: string; content: string }>(
      'daylog_weekly_reflections',
      userId,
      'week_start',
    ),
    loadRows<{ month: string; content: string }>(
      'daylog_monthly_drafts',
      userId,
      'month',
    ),
  ])
  return {
    entries: Object.fromEntries(
      entries.map((row) => [
        row.entry_date,
        {
          mood: row.mood,
          score: row.score,
          built: row.built,
          wins: row.wins,
          losses: row.losses,
          problem: row.problem,
          note: row.note,
        },
      ]),
    ),
    reflections: Object.fromEntries(
      reflections.map((row) => [row.week_start, row.content]),
    ),
    drafts: Object.fromEntries(drafts.map((row) => [row.month, row.content])),
  }
}
export async function saveDaylog(
  userId: string,
  document: DaylogDocument,
  pending: PendingChanges,
): Promise<CloudSaveReceipt> {
  const operations: {
    table: string
    conflict: string
    rows: Record<string, unknown>[]
  }[] = [
    {
      table: 'daylog_entries',
      conflict: 'user_id,entry_date',
      rows: pending.entries.map((date) => ({
        user_id: userId,
        entry_date: date,
        ...normalizeEntry(document.entries[date]),
      })),
    },
    {
      table: 'daylog_weekly_reflections',
      conflict: 'user_id,week_start',
      rows: pending.reflections.map((date) => ({
        user_id: userId,
        week_start: date,
        content: document.reflections[date],
      })),
    },
    {
      table: 'daylog_monthly_drafts',
      conflict: 'user_id,month',
      rows: pending.drafts.map((month) => ({
        user_id: userId,
        month,
        content: document.drafts[month],
      })),
    },
  ]
  // Retry is safe: each row is identified by its owner and calendar key.
  for (const operation of operations) {
    if (!operation.rows.length) continue
    const { error } = await database()
      .from(operation.table)
      .upsert(operation.rows, { onConflict: operation.conflict })
    if (error) throw explainError(error)
  }

  // A write response alone is not enough: re-fetch and compare every changed record.
  const fetched = await loadDaylog(userId)
  verifySavedChanges(document, fetched, pending)
  return { document: fetched, verifiedAt: new Date().toISOString() }
}
