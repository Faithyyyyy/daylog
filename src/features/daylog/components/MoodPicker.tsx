import { Icon } from '../../../components/ui/Icon'
import { moods } from '../constants'
export function MoodPicker({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number) => void
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>How are you feeling?</h2>
        <span className="subtle">CHECK IN</span>
      </div>
      <p className="hint">No right answer. Just be honest.</p>
      <div className="moods">
        {moods.map((m, i) => (
          <button
            key={m.name}
            aria-pressed={value === i}
            onClick={() => onChange(i)}
          >
            <Icon name={m.icon} size={29} />
            <span>{m.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
