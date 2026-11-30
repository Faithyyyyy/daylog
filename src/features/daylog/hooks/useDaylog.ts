import { useEffect, useState } from 'react'
import type { DaylogDocument, StoredDaylog, UpdateEntry } from '../types'
import { createEmptyEntry } from '../utils/entry'
import { dateKey, monthKey, weekKey } from '../utils/dates'
import {
  emptyStore,
  loadLocalStore,
  saveLocalStore,
} from '../services/localStorage'
import { loadDaylog, saveDaylog } from '../services/daylogRepository'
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
function mergeCloud(remote: DaylogDocument, local: StoredDaylog): StoredDaylog {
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
export function useDaylog(date: Date, userId?: string) {
  const baseStorageKey = `daylog.v2.${userId ?? 'browser'}`
  const [initial] = useState(() => {
    try {
      return { store: loadLocalStore(baseStorageKey), error: '' }
    } catch {
      return {
        store: emptyStore(),
        error:
          'Could not read the original browser cache. New edits are kept separately; export your logs before leaving.',
      }
    }
  })
  // Preserve an unreadable original cache instead of overwriting it with an empty document.
  const storageKey = initial.error
    ? `${baseStorageKey}.recovery`
    : baseStorageKey
  const [store, setStore] = useState<StoredDaylog>(initial.store)
  const [loading, setLoading] = useState(Boolean(userId))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [storageError, setStorageError] = useState(initial.error)
  const [cloudLoaded, setCloudLoaded] = useState(!userId)
  const [saveMessage, setSaveMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const selectedKey = dateKey(date)
  const selectedWeek = weekKey(date)
  const selectedMonth = monthKey(date)
  useEffect(() => {
    try {
      saveLocalStore(storageKey, store)
      setStorageError(initial.error)
    } catch {
      setStorageError(
        'Browser storage is unavailable or full. Export your logs to keep a copy.',
      )
    }
  }, [storageKey, store, initial.error])
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    loadDaylog(userId)
      .then((remote) => {
        if (cancelled) return
        setStore((local) => mergeCloud(remote, local))
        setCloudLoaded(true)
        setError('')
      })
      .catch((reason) => {
        if (!cancelled)
          setError(
            reason instanceof Error
              ? reason.message
              : 'Could not load your cloud logs.',
          )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, retryCount])
  const updateEntry: UpdateEntry = (field, value) => {
    setSaveMessage('')
    setStore((current) => ({
      ...current,
      document: {
        ...current.document,
        entries: {
          ...current.document.entries,
          [selectedKey]: {
            ...(current.document.entries[selectedKey] ?? createEmptyEntry()),
            [field]: value,
          },
        },
      },
      pending: {
        ...current.pending,
        entries: [...new Set([...current.pending.entries, selectedKey])],
      },
    }))
  }
  function updateText(
    group: 'reflections' | 'drafts',
    key: string,
    value: string,
  ) {
    setSaveMessage('')
    setStore((current) => ({
      ...current,
      document: {
        ...current.document,
        [group]: { ...current.document[group], [key]: value },
      },
      pending: {
        ...current.pending,
        [group]: [...new Set([...current.pending[group], key])],
      },
    }))
  }
  async function saveChanges() {
    const snapshot = store
    setError('')
    setSaving(true)
    try {
      if (!userId) saveLocalStore(storageKey, snapshot)
      if (userId) {
        if (!cloudLoaded)
          throw new Error(
            'Load your cloud logs before saving. Use Retry connection first.',
          )
        await saveDaylog(userId, snapshot.document, snapshot.pending)
        setStore((current) => ({
          ...current,
          pending: {
            entries: current.pending.entries.filter(
              (key) =>
                !snapshot.pending.entries.includes(key) ||
                current.document.entries[key] !==
                  snapshot.document.entries[key],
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
          },
        }))
        setSaveMessage('Saved to Supabase')
      } else {
        setSaveMessage('Saved in this browser')
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Save failed. Your edits are still on this page.',
      )
    } finally {
      setSaving(false)
    }
  }
  function retryConnection() {
    setLoading(true)
    setError('')
    setRetryCount((count) => count + 1)
  }
  const pending = Object.values(store.pending).some((keys) => keys.length > 0)
  return {
    entries: store.document.entries,
    entry: store.document.entries[selectedKey] ?? createEmptyEntry(),
    updateEntry,
    reflection: store.document.reflections[selectedWeek] ?? '',
    setReflection: (value: string) =>
      updateText('reflections', selectedWeek, value),
    draft: store.document.drafts[selectedMonth] ?? '',
    setDraft: (value: string) => updateText('drafts', selectedMonth, value),
    document: store.document,
    loading,
    saving,
    error,
    storageError,
    pending,
    cloudLoaded,
    saveMessage,
    saveChanges,
    retryConnection,
  }
}
