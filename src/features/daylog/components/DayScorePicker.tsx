import { Icon } from '../../../components/ui/Icon'
export function DayScorePicker({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number) => void
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>How did the day go?</h2>
        <Icon name="spark" size={18} />
      </div>
      <p className="hint">Give your day a little perspective.</p>
      <div className="scores">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            aria-pressed={value === n}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="score-labels">
        <span>A rough one</span>
        <span>Would repeat</span>
      </div>
    </section>
  )
}
