import type { Entries } from '../types'
import { dateKey, getWeekDays } from '../utils/dates'
export function WeekChart({ entries, date }: { entries: Entries; date: Date }) {
  return (
    <section className="panel weekly">
      <h2>Your week at a glance</h2>
      <p className="hint">A little progress adds up.</p>
      <div className="bars">
        {getWeekDays(date).map((day) => {
          const key = dateKey(day)
          const score = entries[key]?.score
          return (
            <div key={key} className={key === dateKey(date) ? 'is-today' : ''}>
              <span>{score ? `${score}/5` : '—'}</span>
              <div className="bar-track">
                <div
                  className={score ? 'scored' : ''}
                  style={{ height: score ? `${score * 20}%` : '3%' }}
                />
              </div>
              <b>{day.toLocaleDateString('en', { weekday: 'short' })}</b>
              <small>{day.getDate()}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}
