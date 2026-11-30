import { Icon } from './Icon'
import type { IconName } from './Icon'
interface SectionHeadingProps {
  title: string
  icon?: IconName
}
export function SectionHeading({ title, icon }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      {icon && (
        <span className={'section-icon ' + icon}>
          <Icon name={icon} />
        </span>
      )}
      <h2>{title}</h2>
    </div>
  )
}
