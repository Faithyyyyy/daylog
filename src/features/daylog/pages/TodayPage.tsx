import type { Entry, UpdateEntry } from '../types'
import { hasContent } from '../utils/entry'
import { MoodPicker } from '../components/MoodPicker'
import { DayScorePicker } from '../components/DayScorePicker'
import { EntryListEditor } from '../components/EntryListEditor'
import { ProblemEditor } from '../components/ProblemEditor'
import { JournalEditor } from '../components/JournalEditor'
export function TodayPage({
  entry,
  update,
}: {
  entry: Entry
  update: UpdateEntry
}) {
  return (
    <>
      <div className="check-in">
        <MoodPicker
          value={entry.mood}
          onChange={(value) => update('mood', value)}
        />
        <DayScorePicker
          value={entry.score}
          onChange={(value) => update('score', value)}
        />
      </div>
      <div className="section-divider">
        <span>THE DAY, IN DETAILS</span>
        <i />
      </div>
      <div className="details-grid">
        <div className="column">
          <EntryListEditor
            title="What did you build?"
            hint="Made, fixed, shipped, or finally figured out."
            icon="build"
            items={entry.built}
            onChange={(v) => update('built', v)}
            placeholder="e.g. Built the login page"
          />
          <ProblemEditor
            value={entry.problem}
            onChange={(value) => update('problem', value)}
          />
        </div>
        <div className="column">
          <EntryListEditor
            title="Today's wins"
            hint="Big or small, give yourself some credit."
            icon="trophy"
            items={entry.wins}
            onChange={(v) => update('wins', v)}
            placeholder="Something you're proud of…"
          />
          <EntryListEditor
            title="Ls & lessons"
            hint="A miss is still something to learn from."
            icon="lesson"
            items={entry.losses}
            onChange={(v) => update('losses', v)}
            placeholder="What happened? What did you learn?"
          />
        </div>
      </div>
      <JournalEditor
        value={entry.note}
        onChange={(value) => update('note', value)}
        logged={hasContent(entry)}
      />
    </>
  )
}
