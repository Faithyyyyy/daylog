import type { Entries } from '../types'
import { SectionHeading } from '../../../components/ui/SectionHeading'
import { EntryStats } from '../components/EntryStats'
import { WeekChart } from '../components/WeekChart'
import { weekEntries } from '../utils/history'
interface WeekPageProps {
  entries: Entries
  date: Date
  reflection: string
  onReflectionChange: (value: string) => void
}
export function WeekPage({
  entries,
  date,
  reflection,
  onReflectionChange,
}: WeekPageProps) {
  const days = weekEntries(entries, date)
  const wins = days.flatMap(({ entry }) => entry.wins)
  return (
    <>
      <EntryStats entries={days} period="week" />
      <WeekChart entries={entries} date={date} />
      <section className="panel">
        <SectionHeading title="Wins this week" icon="trophy" />
        {wins.length ? (
          wins.map((win, index) => (
            <p className="recap-item" key={index}>
              {win}
            </p>
          ))
        ) : (
          <p className="empty">
            Your wins will find a home here. Add your first one in Today.
          </p>
        )}
      </section>
      <section className="panel journal">
        <h2>End-of-week reflection</h2>
        <p className="hint">
          What did you accomplish? What carries into next week?
        </p>
        <textarea
          aria-label="Weekly reflection"
          value={reflection}
          onChange={(event) => onReflectionChange(event.target.value)}
          placeholder="This week I…"
        />
      </section>
    </>
  )
}
