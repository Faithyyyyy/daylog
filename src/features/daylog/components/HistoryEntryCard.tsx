import type { DatedEntry } from '../types'
import { moods } from '../constants'
import { parseDateKey } from '../utils/dates'
import { Icon } from '../../../components/ui/Icon'
interface HistoryEntryCardProps {
  item: DatedEntry
  onOpen: (date: string) => void
  syncStatus: string
}
export function HistoryEntryCard({
  item: { date, entry },
  onOpen,
  syncStatus,
}: HistoryEntryCardProps) {
  const day = parseDateKey(date)
  const mood = entry.mood !== null ? moods[entry.mood] : null
  const preview =
    entry.note.trim() ||
    entry.problem.trim() ||
    entry.built[0] ||
    entry.wins[0] ||
    entry.losses[0] ||
    'A moment to check in.'
  return (
    <button
      className="history-card"
      onClick={() => onOpen(date)}
      aria-label={`Open log for ${day.toLocaleDateString('en', { dateStyle: 'long' })}`}
    >
      <span className="history-date">
        <b>{day.getDate()}</b>
        <span>
          {day.toLocaleDateString('en', { month: 'short', year: 'numeric' })}
        </span>
      </span>
      <span className="history-body">
        <span className="history-card-heading">
          <b>{day.toLocaleDateString('en', { weekday: 'long' })}</b>
          <span>
            {mood && (
              <span className="history-mood">
                <Icon name={mood.icon} size={17} />
                {mood.name}
              </span>
            )}
            {entry.score !== null && (
              <span className="history-score">{entry.score}/5</span>
            )}
          </span>
        </span>
        <span className="history-preview">{preview}</span>
        <span className="history-sync-status">{syncStatus}</span>
        <span className="history-meta">
          {entry.built.length} built · {entry.wins.length} wins ·{' '}
          {entry.losses.length} lessons
        </span>
      </span>
      <Icon name="chevronRight" size={18} />
    </button>
  )
}
