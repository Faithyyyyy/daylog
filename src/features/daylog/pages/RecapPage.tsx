import type { Entries } from '../types'
import { EntryStats } from '../components/EntryStats'
import { RecapSection } from '../components/RecapSection'
import { RecapDraft } from '../components/RecapDraft'
import { monthEntries } from '../utils/history'
interface RecapPageProps {
  entries: Entries
  date: Date
  draft: string
  onDraftChange: (value: string) => void
}
export function RecapPage({
  entries,
  date,
  draft,
  onDraftChange,
}: RecapPageProps) {
  const days = monthEntries(entries, date)
  return (
    <>
      <EntryStats entries={days} period="recap" />
      <RecapSection
        title="Everything you built"
        icon="build"
        items={days.flatMap(({ date, entry }) =>
          entry.built.map((text) => ({ date, text })),
        )}
      />
      <RecapSection
        title="Problems you solved"
        icon="spark"
        items={days.flatMap(({ date, entry }) =>
          entry.problem.trim() ? [{ date, text: entry.problem }] : [],
        )}
      />
      <RecapSection
        title="Wins worth remembering"
        icon="trophy"
        items={days.flatMap(({ date, entry }) =>
          entry.wins.map((text) => ({ date, text })),
        )}
      />
      <RecapSection
        title="Ls & lessons"
        icon="lesson"
        items={days.flatMap(({ date, entry }) =>
          entry.losses.map((text) => ({ date, text })),
        )}
      />
      <RecapDraft
        key={date.toLocaleDateString('en', { month: 'long', year: 'numeric' })}
        entries={days}
        date={date}
        draft={draft}
        onDraftChange={onDraftChange}
      />
    </>
  )
}
