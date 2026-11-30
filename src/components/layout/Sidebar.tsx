import { Icon } from '../ui/Icon'
import type { View } from '../../features/daylog/types'
interface SidebarProps {
  tab: View
  dark: boolean
  onNavigate: (view: View) => void
  onToggleTheme: () => void
}
export function Sidebar({
  tab,
  dark,
  onNavigate,
  onToggleTheme,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('today')
        }}
      >
        {/* <span className="brand-icon">
          <Icon name="book" size={23} />
        </span> */}
        daylog<span className="brand-period">.</span>
      </a>
      <div className="nav-label">YOUR PERSONAL LOG</div>
      <nav>
        {(
          [
            { id: 'today', label: 'Today', icon: 'today' },
            { id: 'week', label: 'This week', icon: 'week' },
            { id: 'recap', label: 'Monthly recap', icon: 'recap' },
            { id: 'history', label: 'History', icon: 'history' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => {
              onNavigate(t.id)
            }}
            className={tab === t.id ? 'active' : ''}
          >
            <Icon name={t.icon} />
            <span>{t.label}</span>
            {tab === t.id && <i />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="little-note">
          <Icon name="spark" />
          <p>
            Small steps.
            <br />A story worth keeping.
          </p>
        </div>
        <div className="profile">
          <span className="avatar">Y</span>
          <div>
            <b>Your space</b>
            <small>A little better, every day</small>
          </div>
          <button
            className="icon-button"
            aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            onClick={() => onToggleTheme()}
          >
            <Icon name={dark ? 'sun' : 'moon'} size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}
