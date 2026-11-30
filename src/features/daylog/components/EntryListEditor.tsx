import { useId } from 'react'
import { Icon } from '../../../components/ui/Icon'
import type { IconName } from '../../../components/ui/Icon'
import { nonEmptyItems } from '../utils/entry'

interface EntryListEditorProps {
  title: string
  hint: string
  icon: IconName
  items: string[]
  onChange: (items: string[]) => void
  placeholder: string
}

export function EntryListEditor({
  title,
  hint,
  icon,
  items,
  onChange,
  placeholder,
}: EntryListEditorProps) {
  const fieldId = useId()
  const hintId = `${fieldId}-hint`
  const helpId = `${fieldId}-help`

  return (
    <section className="panel">
      <div className="section-heading">
        <span className={`section-icon ${icon}`}>
          <Icon name={icon} />
        </span>
        <h2>
          <label htmlFor={fieldId}>{title}</label>
        </h2>
        <span className="count">{nonEmptyItems(items).length}</span>
      </div>
      <p className="hint" id={hintId}>
        {hint}
      </p>
      <textarea
        id={fieldId}
        className="entry-list-field"
        aria-describedby={`${hintId} ${helpId}`}
        value={items.join('\n')}
        onChange={(event) => onChange(event.target.value.split('\n'))}
        placeholder={placeholder}
        rows={3}
      />
      <p className="entry-field-help" id={helpId}>
        One item per line. All text is included when you save.
      </p>
    </section>
  )
}
