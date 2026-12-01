import { useEffect, useState } from 'react'
import type { DaylogDocument, StoredDaylog, UpdateEntry } from '../types'
import { createEmptyEntry } from '../utils/entry'
import { mergeCloud, applySaveReceipt } from '../utils/sync'
import { dateKey, monthKey, weekKey } from '../utils/dates'
import {
  emptyStore,
  loadLocalStore,
  saveLocalStore,
} from '../services/localStorage'
import { loadDaylog, saveDaylog } from '../services/daylogRepository'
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
  const [cloudDocument, setCloudDocument] = useState<DaylogDocument | null>(
    null,
  )
  const [lastFetchedAt, setLastFetchedAt] = useState('')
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
        setCloudDocument(remote)
        setLastFetchedAt(new Date().toISOString())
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
    setSaveMessage('')
    setSaving(true)
    try {
      if (!userId) saveLocalStore(storageKey, snapshot)
      if (userId) {
        if (!cloudLoaded)
          throw new Error(
            'Load your cloud logs before saving. Use Retry connection first.',
          )
        const receipt = await saveDaylog(
          userId,
          snapshot.document,
          snapshot.pending,
        )
        setStore((current) =>
          applySaveReceipt(current, snapshot, receipt.document),
        )
        setCloudDocument(receipt.document)
        setLastFetchedAt(receipt.verifiedAt)
        setSaveMessage('Saved to Supabase and verified')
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
    if (!userId) return
    setCloudLoaded(false)
    setSaveMessage('')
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
    cloudDocument,
    lastFetchedAt,
    saveMessage,
    saveChanges,
    retryConnection,
  }
}
