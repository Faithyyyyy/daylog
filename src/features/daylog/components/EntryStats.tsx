import type { DatedEntry } from '../types'
interface EntryStatsProps {
  entries: DatedEntry[]
  period: 'week' | 'recap'
}
export function EntryStats({ entries, period }: EntryStatsProps) {
  const built = entries.reduce(
    (total, { entry }) => total + entry.built.length,
    0,
  )
  const wins = entries.reduce(
    (total, { entry }) => total + entry.wins.length,
    0,
  )
  const scores = entries.flatMap(({ entry }) =>
    entry.score === null ? [] : [entry.score],
  )
  const average = scores.length
    ? `${(scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)}/5`
    : '—'
  const stats = [
    { value: String(entries.length), label: 'days logged' },
    { value: String(built), label: 'things built' },
    {
      value: period === 'week' ? String(wins) : average,
      label: period === 'week' ? 'wins collected' : 'average day score',
    },
  ]
  return (
    <div className="stats">
      {stats.map(({ value, label }) => (
        <div className="stat" key={label}>
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
