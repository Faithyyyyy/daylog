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
beforeEach(() => {
  vi.clearAllMocks()
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: mocks.eq,
    order: vi.fn().mockReturnThis(),
    range: mocks.range,
    upsert: mocks.upsert,
  }
  mocks.from.mockReturnValue(query)
  mocks.eq.mockReturnValue(query)
  mocks.range.mockResolvedValue({ data: [], error: null })
  mocks.upsert.mockResolvedValue({ error: null })
})
describe('Supabase persistence', () => {
  it('loads more than one page of logs and scopes reads to the signed-in owner', async () => {
    const rows = Array.from({ length: 500 }, (_, index) => ({
      ...createEmptyEntry(),
      entry_date: `row-${index}`,
    }))
    mocks.range.mockResolvedValueOnce({ data: rows, error: null })
    const document = await loadDaylog('owner-a')
    expect(Object.keys(document.entries)).toHaveLength(500)
    expect(mocks.range).toHaveBeenCalledWith(500, 999)
    expect(mocks.eq).toHaveBeenCalledWith('user_id', 'owner-a')
  })
  it('upserts only pending dates and preserves the selected date and owner', async () => {
    const store = emptyStore()
    store.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      note: 'Yesterday',
    }
    store.document.entries['2026-11-30'] = {
      ...createEmptyEntry(),
      note: 'Today',
    }
    store.pending.entries = ['2026-11-29']
    await saveDaylog('owner-a', store.document, store.pending)
    expect(mocks.upsert).toHaveBeenCalledExactlyOnceWith(
      [
        {
          ...store.document.entries['2026-11-29'],
          user_id: 'owner-a',
          entry_date: '2026-11-29',
        },
      ],
      { onConflict: 'user_id,entry_date' },
    )
  })
  it('surfaces database write failures instead of reporting a successful save', async () => {
    const store = emptyStore()
    store.document.entries['2026-11-29'] = createEmptyEntry()
    store.pending.entries = ['2026-11-29']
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
})

it('saves multiline list edits without blank rows', async () => {
  const store = emptyStore()
  store.document.entries['2026-11-29'] = {
    ...createEmptyEntry(),
    built: [' Built Daylog ', '', 'Fixed history'],
    wins: ['', 'Shipped'],
    losses: ['Learned', ''],
  }
  store.pending.entries = ['2026-11-29']
  await saveDaylog('owner-a', store.document, store.pending)
  expect(mocks.upsert.mock.calls[0][0][0]).toMatchObject({
    built: ['Built Daylog', 'Fixed history'],
    wins: ['Shipped'],
    losses: ['Learned'],
  })
})
