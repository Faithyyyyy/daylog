import { useState } from 'react'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { PageHeading } from './components/layout/PageHeading'
import { PageFooter } from './components/layout/PageFooter'
import { AccountPanel } from './features/auth/AccountPanel'
import { useAuth } from './features/auth/useAuth'
import { DaylogWorkspace } from './features/daylog/DaylogWorkspace'
import type { View } from './features/daylog/types'
import { useEntryDate } from './features/daylog/hooks/useEntryDate'
import './styles/app.css'

const isNetlifyHosted =
  import.meta.env.VITE_NETLIFY_HOSTED === true ||
  window.location.hostname.endsWith('.netlify.app')

export default function App() {
  const [tab, setTab] = useState<View>('today')
  const [dark, setDark] = useState(false)
  const { date, selectDate, goToToday } = useEntryDate()
  const [accountError, setAccountError] = useState('')
  const [saving, setSaving] = useState(false)
  const { session, loading, error } = useAuth()
  function navigate(view: View) {
    if (view === 'today') goToToday()
    setTab(view)
    window.scrollTo(0, 0)
  }
  function openDay(date: Date) {
    selectDate(date)
    setTab('today')
    window.scrollTo(0, 0)
  }
  return (
    <div
      className={dark ? 'app dark' : 'app'}
      data-hosting={isNetlifyHosted ? 'netlify' : undefined}
    >
      <Sidebar
        tab={tab}
        dark={dark}
        onNavigate={navigate}
        onToggleTheme={() => setDark((current) => !current)}
      />
      <main>
        <Topbar tab={tab} />
        <div className="content">
          <PageHeading tab={tab} date={date} />
          {loading ? (
            <p className="panel" role="status">
              Opening your journal…
            </p>
          ) : (
            <>
              <AccountPanel
                email={session?.user.email}
                pending={saving}
                onError={setAccountError}
              />
              {(accountError || error) && (
                <p className="save-error" role="alert">
                  {accountError || error}
                </p>
              )}
              <DaylogWorkspace
                key={session?.user.id ?? 'browser'}
                userId={session?.user.id}
                tab={tab}
                date={date}
                onDateChange={selectDate}
                onOpenDay={openDay}
                onSavingChange={setSaving}
              />
            </>
          )}
          <PageFooter />
        </div>
      </main>
    </div>
  )
}
