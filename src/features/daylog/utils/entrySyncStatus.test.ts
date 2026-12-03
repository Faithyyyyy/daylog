import { expect, it } from 'vitest'
import { entrySyncStatus } from './entrySyncStatus'
import { createEmptyEntry } from './entry'

it('distinguishes local-only days from cloud saves and local edits', () => {
  const entry = { ...createEmptyEntry(), note: 'Tuesday on the laptop' }
  expect(entrySyncStatus(entry, undefined, true, true)).toContain(
    'Only on this device',
  )
  expect(entrySyncStatus(entry, { ...entry }, true, true)).toBe(
    'Saved in Supabase',
  )
  expect(
    entrySyncStatus(
      entry,
      { ...entry, note: 'Older cloud version' },
      true,
      true,
    ),
  ).toBe('Unsaved changes on this device')
  expect(entrySyncStatus(entry, undefined, true, false)).toBe(
    'Cloud status not verified',
  )
  expect(entrySyncStatus(entry, undefined, false, false)).toBe(
    'Only on this device',
  )
})
