import { SectionHeading } from '../../../components/ui/SectionHeading'
export function ProblemEditor({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <section className="panel">
      <SectionHeading title="The hardest problem" icon="spark" />
      <p className="hint">
        What challenged you, and how did you work through it?
      </p>
      <textarea
        aria-label="The hardest problem"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="The problem was… I solved it by…"
      />
    </section>
  )
}
