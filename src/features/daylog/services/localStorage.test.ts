import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyStore, loadLocalStore, saveLocalStore } from './localStorage'
import { createEmptyEntry } from '../utils/entry'
const memory = new Map<string, string>()
beforeEach(() => {
  memory.clear()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
  })
})
describe('local date-based persistence', () => {
  it('restores independent entries, reflections, drafts and pending saves', () => {
    const store = emptyStore()
    store.document.entries['2026-11-29'] = {
      ...createEmptyEntry(),
      note: 'Yesterday',
    }
    store.document.entries['2026-11-30'] = {
      ...createEmptyEntry(),
      note: 'Today',
    }
    store.document.reflections['2026-11-30'] = 'This week'
    store.document.drafts['2026-11'] = 'This month'
    store.pending.entries = ['2026-11-29', '2026-11-30']
    saveLocalStore('owner-a', store)
    expect(loadLocalStore('owner-a')).toEqual(store)
    expect(loadLocalStore('owner-b')).toEqual(emptyStore())
  })
  it('reports malformed caches instead of silently replacing them', () => {
    memory.set('broken', 'not-json')
    expect(() => loadLocalStore('broken')).toThrow()
    expect(memory.get('broken')).toBe('not-json')
  })
  it('rejects incomplete pending state', () => {
    memory.set('broken', JSON.stringify({ ...emptyStore(), pending: {} }))
    expect(() => loadLocalStore('broken')).toThrow()
  })
  it('lets storage failures reach the UI', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('Quota exceeded')
      },
    })
    expect(() => saveLocalStore('full', emptyStore())).toThrow('Quota exceeded')
  })
})
