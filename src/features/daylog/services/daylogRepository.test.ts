import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createEmptyEntry } from '../utils/entry'
import { emptyStore } from './localStorage'

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  range: vi.fn(),
  upsert: vi.fn(),
  eq: vi.fn(),
}))
vi.mock('../../../lib/supabase', () => ({ supabase: { from: mocks.from } }))
import { loadDaylog, saveDaylog } from './daylogRepository'
type Row = Record<string, unknown>
let remote: Record<string, Row[]>

beforeEach(() => {
  vi.resetAllMocks()
  remote = {}
  mocks.range.mockImplementation(
    async (table: string, start: number, end: number) => ({
      data: (remote[table] ?? []).slice(start, end + 1),
      error: null,
    }),
  )
  mocks.upsert.mockImplementation(async (table: string, rows: Row[]) => {
    remote[table] = structuredClone(rows)
    return { error: null }
  })
  mocks.from.mockImplementation((table: string) => {
    const query = {
      select: () => query,
      eq: (column: string, value: string) => {
        mocks.eq(column, value)
        return query
      },
      order: () => query,
      range: (start: number, end: number) => mocks.range(table, start, end),
      upsert: (rows: Row[], options: { onConflict: string }) =>
        mocks.upsert(table, rows, options),
    }
    return query
  })
})

function pendingEntry() {
  const store = emptyStore()
  store.document.entries['2026-11-29'] = {
    ...createEmptyEntry(),
    note: 'Yesterday',
  }
  store.pending.entries = ['2026-11-29']
  return store
}

describe('Supabase persistence and read-back verification', () => {
  it('loads more than one page and scopes reads to the signed-in owner', async () => {
    remote.daylog_entries = Array.from({ length: 501 }, (_, index) => ({
      ...createEmptyEntry(),
      entry_date: `row-${index}`,
    }))
    const document = await loadDaylog('owner-a')
    expect(Object.keys(document.entries)).toHaveLength(501)
    expect(mocks.range).toHaveBeenCalledWith('daylog_entries', 500, 999)
    expect(mocks.eq).toHaveBeenCalledWith('user_id', 'owner-a')
  })
  it('upserts only changed dates and returns values fetched from Supabase', async () => {
    const store = pendingEntry()
    store.document.entries['2026-11-30'] = {
      ...createEmptyEntry(),
      note: 'Unsaved day',
    }
    const receipt = await saveDaylog('owner-a', store.document, store.pending)
    expect(mocks.upsert).toHaveBeenCalledExactlyOnceWith(
      'daylog_entries',
      [
        {
          ...store.document.entries['2026-11-29'],
          user_id: 'owner-a',
          entry_date: '2026-11-29',
        },
      ],
      { onConflict: 'user_id,entry_date' },
    )
    expect(receipt.document.entries['2026-11-29']).toEqual(
      store.document.entries['2026-11-29'],
    )
    expect(receipt.document.entries['2026-11-30']).toBeUndefined()
    expect(Number.isNaN(Date.parse(receipt.verifiedAt))).toBe(false)
  })
  it('does not claim success when a write succeeds but no saved row can be read back', async () => {
    const store = pendingEntry()
    mocks.upsert.mockResolvedValue({ error: null })
    await expect(
      saveDaylog('owner-a', store.document, store.pending),
    ).rejects.toThrow('Could not verify the saved entry')
  })
  it('rejects stale values returned from Supabase', async () => {
    const store = pendingEntry()
    remote.daylog_entries = [
      {
        ...createEmptyEntry(),
        note: 'Stale version',
        entry_date: '2026-11-29',
      },
    ]
    mocks.upsert.mockResolvedValue({ error: null })
    await expect(
      saveDaylog('owner-a', store.document, store.pending),
    ).rejects.toThrow('Could not verify the saved entry')
  })
  it('surfaces database write failures', async () => {
    const store = pendingEntry()
    mocks.upsert.mockResolvedValue({ error: { message: 'Permission denied' } })
    await expect(
      saveDaylog('owner-a', store.document, store.pending),
    ).rejects.toThrow('Permission denied')
  })
  it('explains missing tables', async () => {
    mocks.range.mockResolvedValue({
      data: null,
      error: { code: 'PGRST205', message: 'Not found' },
    })
    await expect(loadDaylog('owner-a')).rejects.toThrow('Run the SQL migration')
  })
  it('normalizes blank list lines before saving and verifies the normalized result', async () => {
    const store = pendingEntry()
    store.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      built: [' Built Daylog ', '', 'Fixed history'],
      wins: ['', 'Shipped'],
      losses: ['Learned', ''],
    }
    const receipt = await saveDaylog('owner-a', store.document, store.pending)
    expect(receipt.document.entries['2026-11-29']).toMatchObject({
      built: ['Built Daylog', 'Fixed history'],
      wins: ['Shipped'],
      losses: ['Learned'],
    })
  })
  it('verifies reflections and recap drafts as well as entries', async () => {
    const store = emptyStore()
    store.document.reflections['2026-11-30'] = 'My week'
    store.document.drafts['2026-11'] = 'My recap'
    store.pending.reflections = ['2026-11-30']
    store.pending.drafts = ['2026-11']
    const receipt = await saveDaylog('owner-a', store.document, store.pending)
    expect(receipt.document.reflections['2026-11-30']).toBe('My week')
    expect(receipt.document.drafts['2026-11']).toBe('My recap')
  })
})
