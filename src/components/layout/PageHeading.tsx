import type { View } from '../../features/daylog/types'
import { getMonthDetails } from '../../features/daylog/utils/dates'
export function PageHeading({ tab, date: now }: { tab: View; date: Date }) {
  const { month, today } = getMonthDetails(now)
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          {now.toLocaleDateString('en', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </div>
        <h1>
          {tab === 'history' ? (
            <>
              Your days, kept close<span>.</span>
            </>
          ) : tab === 'today' ? (
            <>
              One day at a time<span>.</span>
            </>
          ) : tab === 'week' ? (
            <>
              Look how far you’ve come<span>.</span>
            </>
          ) : (
            <>
              {month}, in your words<span>.</span>
            </>
          )}
        </h1>
        <p>
          {tab === 'history'
            ? 'Revisit the work, the wins, and the days in between.'
            : tab === 'today'
              ? 'A place for what you built, what you learned, and how it all felt.'
              : tab === 'week'
                ? 'Take a breath. Your progress is more than a to-do list.'
                : 'Your proof of work, built from the days you showed up.'}
        </p>
      </div>
      <div className="date-badge">
        <span>{month.slice(0, 3).toUpperCase()}</span>
        <b>{today}</b>
      </div>
    </div>
  )
}
