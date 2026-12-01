import { describe, expect, it } from 'vitest'
import { applySaveReceipt, mergeCloud, verifySavedChanges } from './sync'
import { emptyStore } from '../services/localStorage'
import { createEmptyEntry } from './entry'

describe('cloud reconciliation', () => {
  it('keeps edits made while a save was in flight', () => {
    const snapshot = emptyStore()
    snapshot.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      note: 'Submitted',
    }
    snapshot.pending.entries = ['2026-11-29']
    const current = structuredClone(snapshot)
    current.document.entries['2026-11-29'].note = 'More recent edit'
    const result = applySaveReceipt(current, snapshot, snapshot.document)
    expect(result.pending.entries).toEqual(['2026-11-29'])
    expect(result.document.entries['2026-11-29'].note).toBe('More recent edit')
  })
  it('replaces confirmed entries with fetched values and clears their pending state', () => {
    const snapshot = emptyStore()
    snapshot.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      note: 'Submitted',
    }
    snapshot.pending.entries = ['2026-11-29']
    const result = applySaveReceipt(snapshot, snapshot, snapshot.document)
    expect(result.pending.entries).toEqual([])
    expect(result.document).toEqual(snapshot.document)
  })
  it('loads remote history without replacing local unsaved days', () => {
    const local = emptyStore()
    local.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      note: 'Draft',
    }
    local.pending.entries = ['2026-11-29']
    const remote = {
      entries: {
        '2026-11-29': { ...createEmptyEntry(), note: 'Cloud' },
        '2026-11-28': { ...createEmptyEntry(), note: 'Older day' },
      },
      reflections: {},
      drafts: {},
    }
    const result = mergeCloud(remote, local)
    expect(result.document.entries['2026-11-29'].note).toBe('Draft')
    expect(result.document.entries['2026-11-28'].note).toBe('Older day')
  })
  it('rejects missing weekly and monthly records during verification', () => {
    const store = emptyStore()
    store.document.reflections['2026-11-30'] = 'Week'
    store.pending.reflections = ['2026-11-30']
    expect(() =>
      verifySavedChanges(store.document, emptyStore().document, store.pending),
    ).toThrow('Could not verify the saved reflection')
    store.pending.reflections = []
    store.document.drafts['2026-11'] = 'Month'
    store.pending.drafts = ['2026-11']
    expect(() =>
      verifySavedChanges(store.document, emptyStore().document, store.pending),
    ).toThrow('Could not verify the saved recap')
  })
})
