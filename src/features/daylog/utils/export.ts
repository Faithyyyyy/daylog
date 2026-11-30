import type { DaylogDocument } from '../types'
import { dateKey } from './dates'
export function exportDaylog(document: DaylogDocument) {
  const blob = new Blob(
    [
      JSON.stringify(
        { version: 1, exportedAt: new Date().toISOString(), ...document },
        null,
        2,
      ),
    ],
    { type: 'application/json' },
  )
  const url = URL.createObjectURL(blob)
  const link = window.document.createElement('a')
  link.href = url
  link.download = `daylog-${dateKey(new Date())}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
