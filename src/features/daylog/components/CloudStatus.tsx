import type { DaylogDocument, Entry } from '../types'
import { hasContent } from '../utils/entry'
import { loggedEntries } from '../utils/history'
import { sameEntry } from '../utils/sync'
interface CloudStatusProps {
  cloud: boolean
  ready: boolean
  loading: boolean
  date: string
  entry: Entry
  document: DaylogDocument | null
  fetchedAt: string
  onRefresh: () => void
  saving: boolean
}
export function CloudStatus({
  cloud,
  ready,
  loading,
  date,
  entry,
  document,
  fetchedAt,
  onRefresh,
  saving,
}: CloudStatusProps) {
  if (!cloud)
    return (
      <p className="cloud-status offline">
        This journal is stored on this device only. Sign in before saving to
        Supabase.
      </p>
    )
  const remote = document?.entries[date]
  const saved = Boolean(remote && hasContent(remote))
  const matches = sameEntry(entry, remote)
  const status = loading
    ? 'Fetching your logs from Supabase…'
    : !ready
      ? 'Cloud connection not verified. Your browser copy is still available.'
      : saved && matches
        ? `${date} · Saved in Supabase`
        : saved
          ? `${date} · Saved in Supabase, with new changes waiting to save`
          : hasContent(entry)
            ? `${date} · Not saved to Supabase yet`
            : `${date} · No cloud entry yet`
  return (
    <section className="cloud-status" aria-label="Cloud storage status">
      <div>
        <p role="status">{status}</p>
        {ready && document && (
          <small>
            {loggedEntries(document.entries).length} logged days fetched from
            Supabase
            {fetchedAt
              ? ` · Last checked ${new Date(fetchedAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}`
              : ''}
          </small>
        )}
      </div>
      <button
        className="secondary"
        onClick={onRefresh}
        disabled={loading || saving}
      >
        Refresh from Supabase
      </button>
    </section>
  )
}
