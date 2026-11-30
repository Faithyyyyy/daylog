import { Icon } from '../../../components/ui/Icon'
import { useState } from 'react'
import type { DatedEntry } from '../types'
import { generateRecap } from '../utils/recap'
export function RecapDraft({
  entries,
  date,
  draft,
  onDraftChange: setDraft,
}: {
  entries: DatedEntry[]
  date: Date
  draft: string
  onDraftChange: (value: string) => void
}) {
  const [copied, setCopied] = useState(false)
  function generateDraft() {
    setDraft(generateRecap(entries, date))
    setCopied(false)
  }
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  function updateDraft(value: string) {
    setDraft(value)
    setCopied(false)
  }

  return (
    <section className="panel">
      <h2>Your month, ready to share</h2>
      <p className="hint">
        Turn your entries into a recap you can edit and make your own.
      </p>
      <div className="draft-actions">
        <button className="primary" onClick={generateDraft}>
          <Icon name="recap" size={18} />
          Generate draft
        </button>
        {draft && (
          <button className="secondary" onClick={copyDraft}>
            {copied ? 'Copied' : 'Copy draft'}
          </button>
        )}
      </div>
      {draft && (
        <textarea
          className="draft"
          aria-label="Monthly recap draft"
          value={draft}
          onChange={(event) => updateDraft(event.target.value)}
        />
      )}
    </section>
  )
}
