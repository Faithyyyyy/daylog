import type { IconName } from '../../../components/ui/Icon'
import { SectionHeading } from '../../../components/ui/SectionHeading'
import { parseDateKey } from '../utils/dates'
export interface RecapItem {
  date: string
  text: string
}
interface RecapSectionProps {
  title: string
  icon: IconName
  items: RecapItem[]
}
export function RecapSection({ title, icon, items }: RecapSectionProps) {
  return (
    <section className="panel">
      <SectionHeading title={title} icon={icon} />
      {items.length ? (
        items.map((item, index) => (
          <div className="recap-item" key={`${item.date}-${index}`}>
            <time dateTime={item.date}>
              {parseDateKey(item.date).toLocaleDateString('en', {
                month: 'short',
                day: 'numeric',
              })}
            </time>
            <span>{item.text}</span>
          </div>
        ))
      ) : (
        <p className="empty">
          Your daily logs will collect here. There's still a story to write.
        </p>
      )}
    </section>
  )
}
