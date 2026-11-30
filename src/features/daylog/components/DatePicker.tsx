import { Icon } from '../../../components/ui/Icon'
import { dateKey, parseDateKey, shiftDate } from '../utils/dates'
interface DatePickerProps {
  date: Date
  onChange: (date: Date) => void
}
export function DatePicker({ date, onChange }: DatePickerProps) {
  const today = dateKey(new Date())
  const selected = dateKey(date)
  return (
    <div className="date-toolbar">
      <div className="date-controls">
        <button
          className="date-step"
          aria-label="Previous day"
          onClick={() => onChange(shiftDate(date, -1))}
        >
          <Icon name="chevronLeft" size={18} />
        </button>
        <label className="date-field">
          <Icon name="today" size={18} />
          <span className="sr-only">Entry date</span>
          <input
            type="date"
            aria-label="Entry date"
            value={selected}
            max={today}
            onChange={(event) => {
              if (event.target.value && event.target.value <= today)
                onChange(parseDateKey(event.target.value))
            }}
          />
        </label>
        <button
          className="date-step"
          aria-label="Next day"
          disabled={selected >= today}
          onClick={() => onChange(shiftDate(date, 1))}
        >
          <Icon name="chevronRight" size={18} />
        </button>
      </div>
      <button
        className="secondary"
        disabled={selected === today}
        onClick={() => onChange(parseDateKey(today))}
      >
        Back to today
      </button>
    </div>
  )
}
