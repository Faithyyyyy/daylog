import { dateKey } from '../utils/dates'
interface PastDateNoticeProps {
  date: Date
  onToday: () => void
}
export function PastDateNotice({ date, onToday }: PastDateNoticeProps) {
  if (dateKey(date) === dateKey(new Date())) return null
  return (
    <div className="past-date-notice" role="note">
      <p>
        Editing{' '}
        {date.toLocaleDateString('en', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}
        . Saving updates this day’s entry.
      </p>
      <button className="secondary" onClick={onToday}>
        Write today’s log
      </button>
    </div>
  )
}
