import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import type { View } from './types'
import { useDaylog } from './hooks/useDaylog'
import { PastDateNotice } from './components/PastDateNotice'
import { DatePicker } from './components/DatePicker'
import { MonthActivity } from './components/MonthActivity'
import { CloudStatus } from './components/CloudStatus'
import { SaveBar } from './components/SaveBar'
import { TodayPage } from './pages/TodayPage'
import { WeekPage } from './pages/WeekPage'
import { RecapPage } from './pages/RecapPage'
import { HistoryPage } from './pages/HistoryPage'
import { dateKey, parseDateKey } from './utils/dates'
import { exportDaylog } from './utils/export'
interface DaylogWorkspaceProps {
  userId?: string
  tab: View
  date: Date
  onDateChange: (date: Date) => void
  onOpenDay: (date: Date) => void
  onSavingChange: (saving: boolean) => void
}
export function DaylogWorkspace({
  userId,
  tab,
  date,
  onDateChange,
  onOpenDay,
  onSavingChange,
}: DaylogWorkspaceProps) {
  const log = useDaylog(date, userId)
  useEffect(() => {
    onSavingChange(log.saving)
  }, [log.saving, onSavingChange])
  useEffect(() => {
    if (tab === 'history') log.refreshFromCloud()
  }, [tab, log.refreshFromCloud])
  function openDay(key: string) {
    onOpenDay(parseDateKey(key))
  }
  return (
    <>
      {tab !== 'history' && <DatePicker date={date} onChange={onDateChange} />}
      {tab === 'today' && (
        <PastDateNotice date={date} onToday={() => onOpenDay(new Date())} />
      )}
      <SaveBar
        cloud={Boolean(userId)}
        cloudConfigured={Boolean(supabase)}
        cloudReady={log.cloudLoaded}
        pending={log.pending}
        loading={log.loading}
        saving={log.saving}
        error={log.error}
        storageError={log.storageError}
        message={log.saveMessage}
        onSave={log.saveChanges}
        onRetry={log.retryConnection}
        onExport={() => exportDaylog(log.document)}
      />
      <CloudStatus
        cloud={Boolean(userId)}
        ready={log.cloudLoaded}
        loading={log.loading}
        date={dateKey(date)}
        entry={log.entry}
        document={log.cloudDocument}
        fetchedAt={log.lastFetchedAt}
        onRefresh={log.retryConnection}
        saving={log.saving}
      />
      {tab !== 'history' && (
        <MonthActivity
          entries={log.entries}
          date={date}
          onSelectDate={(day) => openDay(dateKey(day))}
        />
      )}
      <fieldset
        className="workspace-fields"
        disabled={log.loading || log.saving}
      >
        {tab === 'today' && (
          <TodayPage
            key={dateKey(date)}
            entry={log.entry}
            update={log.updateEntry}
          />
        )}
        {tab === 'week' && (
          <WeekPage
            entries={log.entries}
            date={date}
            reflection={log.reflection}
            onReflectionChange={log.setReflection}
          />
        )}
        {tab === 'recap' && (
          <RecapPage
            entries={log.entries}
            date={date}
            draft={log.draft}
            onDraftChange={log.setDraft}
          />
        )}
        {tab === 'history' && (
          <HistoryPage
            entries={log.entries}
            onOpen={openDay}
            cloud={Boolean(userId)}
            cloudEntries={log.cloudDocument?.entries ?? null}
            cloudReady={log.cloudLoaded}
          />
        )}
      </fieldset>
    </>
  )
}
