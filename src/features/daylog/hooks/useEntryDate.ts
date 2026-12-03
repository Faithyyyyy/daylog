import { useEffect, useState } from 'react'
import { dateKey } from '../utils/dates'

type Selection = { mode: 'today' } | { mode: 'date'; date: Date }

export function useEntryDate() {
  const [today, setToday] = useState(() => new Date())
  const [selection, setSelection] = useState<Selection>({ mode: 'today' })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function refreshToday() {
      const now = new Date()
      setToday((current) => (dateKey(current) === dateKey(now) ? current : now))
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      clearTimeout(timer)
      timer = setTimeout(refreshToday, midnight.getTime() - now.getTime() + 50)
    }
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') refreshToday()
    }
    refreshToday()
    window.addEventListener('focus', refreshToday)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refreshToday)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  function selectDate(date: Date) {
    const now = new Date()
    setToday(now)
    setSelection(
      dateKey(date) === dateKey(now)
        ? { mode: 'today' }
        : { mode: 'date', date },
    )
  }

  function goToToday() {
    setToday(new Date())
    setSelection({ mode: 'today' })
  }

  return {
    date: selection.mode === 'today' ? today : selection.date,
    selectDate,
    goToToday,
  }
}
