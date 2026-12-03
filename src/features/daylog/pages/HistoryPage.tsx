import { useMemo, useState } from 'react'
import { entrySyncStatus } from '../utils/entrySyncStatus'
import type { Entries } from '../types'
import { filterHistory, loggedEntries } from '../utils/history'
import { Icon } from '../../../components/ui/Icon'
import { HistoryEntryCard } from '../components/HistoryEntryCard'
interface HistoryPageProps {
  entries: Entries
  onOpen: (date: string) => void
  cloud?: boolean
  cloudEntries?: Entries | null
  cloudReady?: boolean
}
const PAGE_SIZE = 20
export function HistoryPage({
  entries,
  onOpen,
  cloud = false,
  cloudEntries = null,
  cloudReady = false,
}: HistoryPageProps) {
  const [month, setMonth] = useState('')
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const results = useMemo(
    () => filterHistory(entries, month, query),
    [entries, month, query],
  )
  const total = loggedEntries(entries).length
  function clearFilters() {
    setMonth('')
    setQuery('')
    setVisible(PAGE_SIZE)
  }
  return (
    <section className="history-view">
      <div className="history-filters">
        <label className="history-search">
          <Icon name="search" size={18} />
          <span className="sr-only">Search your logs</span>
          <input
            type="search"
            placeholder="Search your days…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setVisible(PAGE_SIZE)
            }}
          />
        </label>
        <label className="history-month">
          Month
          <input
            type="month"
            aria-label="Filter history by month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value)
              setVisible(PAGE_SIZE)
            }}
          />
        </label>
        {(month || query) && (
          <button className="secondary" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>
      <p className="history-results" role="status">
        {results.length} {results.length === 1 ? 'day' : 'days'}
        {month || query
          ? ' matching your filters'
          : ` in your journal · ${total} total`}
      </p>
      <p className="history-sync-hint">
        Days marked “Only on this device” are browser drafts, not cloud saves.
        Use Save changes to upload them after signing in.
      </p>
      {results.length ? (
        <div className="history-list">
          {results.slice(0, visible).map((item) => (
            <HistoryEntryCard
              key={item.date}
              item={item}
              onOpen={onOpen}
              syncStatus={entrySyncStatus(
                item.entry,
                cloudEntries?.[item.date],
                cloud,
                cloudReady,
              )}
            />
          ))}
        </div>
      ) : (
        <div className="panel history-empty">
          <Icon name="history" size={32} />
          <h2>
            {total ? 'No matching days' : 'Your story starts with one day'}
          </h2>
          <p>
            {total
              ? 'Try another month or a different search.'
              : 'Log a mood, a win, or a few words. Your past days will collect here.'}
          </p>
          {total > 0 && (
            <button className="secondary" onClick={clearFilters}>
              Show all days
            </button>
          )}
        </div>
      )}
      {visible < results.length && (
        <button
          className="secondary load-more"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
        >
          Show more days
        </button>
      )}
    </section>
  )
}
