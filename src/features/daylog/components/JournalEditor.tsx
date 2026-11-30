import { Icon } from '../../../components/ui/Icon'
import { prompts } from '../constants'
export function JournalEditor({
  value,
  onChange,
  logged,
}: {
  value: string
  onChange: (value: string) => void
  logged: boolean
}) {
  return (
    <section className="panel journal">
      <div className="section-heading">
        <span className="section-icon book">
          <Icon name="book" />
        </span>
        <h2>A little more about today</h2>
        <span className="subtle">JUST FOR YOU</span>
      </div>
      <p className="hint">
        Start with a prompt, or follow your own train of thought.
      </p>
      <div className="prompts">
        {prompts.map((p) => (
          <button
            key={p}
            onClick={() => onChange(value + (value ? '\n\n' : '') + p + ' ')}
          >
            {p}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Write about your day"
        placeholder="Today I…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="journal-footer">
        <span>{value.trim() ? value.trim().split(/\s+/).length : 0} words</span>
        <span>
          {logged
            ? 'Use Save changes to keep your log'
            : 'A blank page. All yours.'}
        </span>
      </div>
    </section>
  )
}
