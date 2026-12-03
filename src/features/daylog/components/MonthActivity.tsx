import { Icon } from '../../../components/ui/Icon'
import type { Entries } from '../types'
import { hasContent } from '../utils/entry'
import { dateKey, getMonthDetails, parseDateKey } from '../utils/dates'
import { monthEntries } from '../utils/history'
interface MonthActivityProps {
  entries: Entries
  date: Date
  onSelectDate: (date: Date) => void
}
export function MonthActivity({
  entries,
  date,
  onSelectDate,
}: MonthActivityProps) {
  const { month, monthLength } = getMonthDetails(date)
  const selected = dateKey(date)
  const today = dateKey(new Date())
  return (
    <section className="month-panel">
      <div className="month-header">
        <div>
          <Icon name="today" size={18} />
          <b>
            {month} {date.getFullYear()}
          </b>
        </div>
        <span>
          <b>{monthEntries(entries, date).length}</b> / {monthLength} days
          logged
        </span>
      </div>
      <div className="heatmap" aria-label={`${month} activity`}>
        {Array.from({ length: monthLength }, (_, index) => {
          const key = dateKey(
            new Date(date.getFullYear(), date.getMonth(), index + 1),
          )
          const entry = entries[key]
          const logged = entry && hasContent(entry)
          const label = `${month} ${index + 1}${logged ? ' · logged' : ' · no entry'}`
          return (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={key === selected}
              disabled={key > today}
              onClick={() => onSelectDate(parseDateKey(key))}
              className={`day-cell ${key === today ? 'current' : ''} ${key === selected ? 'selected' : ''} ${logged ? `level-${entry.score ?? 1}` : ''}`}
            >
              {key === today && <span />}
            </button>
          )
        })}
      </div>
      <div className="month-footer">
        <span>This month only. History includes all months.</span>
        <div className="legend">
          Less{' '}
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} className={`level-${level}`} />
          ))}{' '}
          More
        </div>
      </div>
    </section>
  )
}
