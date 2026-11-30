import type { DatedEntry } from '../types'
export function generateRecap(entries: DatedEntry[], date: Date): string {
  const month = date.toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  })
  const list = (items: string[]) =>
    items.length
      ? items.map((item) => `• ${item}`).join('\n')
      : 'Nothing logged yet.'
  return [
    `${month} recap`,
    `I logged ${entries.length} ${entries.length === 1 ? 'day' : 'days'} this month.`,
    'What I built',
    list(entries.flatMap(({ entry }) => entry.built)),
    'Problems I solved',
    list(
      entries.flatMap(({ entry }) =>
        entry.problem.trim() ? [entry.problem] : [],
      ),
    ),
    'Wins',
    list(entries.flatMap(({ entry }) => entry.wins)),
    'Lessons',
    list(entries.flatMap(({ entry }) => entry.losses)),
  ].join('\n\n')
}
