interface SaveBarProps {
  cloud: boolean
  cloudReady: boolean
  pending: boolean
  loading: boolean
  saving: boolean
  error: string
  storageError: string
  message: string
  onSave: () => void
  onRetry: () => void
  onExport: () => void
}
export function SaveBar({
  cloud,
  cloudReady,
  pending,
  loading,
  saving,
  error,
  storageError,
  message,
  onSave,
  onRetry,
  onExport,
}: SaveBarProps) {
  const status = loading
    ? 'Loading your cloud logs…'
    : saving
      ? 'Saving your changes…'
      : message ||
        (cloud
          ? !cloudReady
            ? 'Supabase has not loaded. Check the connection message below.'
            : pending
              ? 'Changes waiting to save'
              : 'Your cloud logs are up to date'
          : 'Saved in this browser · sign in for cloud storage')
  return (
    <div className="save-area">
      <div className="save-bar">
        <span role="status" aria-live="polite">
          {status}
        </span>
        <div>
          <button className="secondary" onClick={onExport}>
            Export logs
          </button>
          <button
            className="primary"
            onClick={onSave}
            disabled={loading || saving}
          >
            {saving ? 'Saving…' : cloud ? 'Save changes' : 'Save locally'}
          </button>
        </div>
      </div>
      {storageError && (
        <p className="save-error" role="alert">
          {storageError}
        </p>
      )}
      {error && (
        <div className="save-error" role="alert">
          <p>{error}</p>
          {cloud && (
            <button
              className="secondary"
              disabled={loading || saving}
              onClick={onRetry}
            >
              Retry connection
            </button>
          )}
        </div>
      )}
    </div>
  )
}
