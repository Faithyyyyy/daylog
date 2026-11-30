import type { View } from '../../features/daylog/types'
export function Topbar({ tab }: { tab: View }) {
  return (
    <header className="topbar">
      <span>
        {tab === 'history'
          ? 'Your personal archive'
          : tab === 'today'
            ? 'Your daily space'
            : tab === 'week'
              ? 'A little perspective'
              : 'The bigger picture'}
      </span>
      {/* <span className="preview-label">UI preview · session only</span> */}
    </header>
  )
}
