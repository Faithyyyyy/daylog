import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
interface AccountPanelProps {
  email?: string
  pending: boolean
  onError: (message: string) => void
}
export function AccountPanel({ email, pending, onError }: AccountPanelProps) {
  const [expanded, setExpanded] = useState(false)
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: address.trim(),
        password,
      })
      if (error) throw error
      setPassword('')
      onError('')
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : 'Sign-in failed. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }
  async function signOut() {
    if (!supabase) return
    setBusy(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not sign out.')
    } finally {
      setBusy(false)
    }
  }
  if (!supabase)
    return (
      <p className="storage-notice">
        Browser storage only. Configure Supabase to access your logs on other
        devices.
      </p>
    )
  return (
    <section className="account-panel">
      <div className="account-summary">
        <div>
          <b>{email ? 'Your private journal' : 'Keep your days with you'}</b>
          <p>
            {email
              ? `Signed in as ${email}`
              : 'Entries stay in this browser until you sign in. Sign in to access your cloud logs.'}
          </p>
        </div>
        {email ? (
          <button
            className="secondary"
            onClick={signOut}
            disabled={busy || pending}
          >
            {busy ? 'Signing out…' : 'Sign out'}
          </button>
        ) : (
          <button
            className="secondary"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? 'Close sign-in' : 'Sign in'}
          </button>
        )}
      </div>
      {!email && expanded && (
        <form className="sign-in-form" onSubmit={signIn}>
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in to Daylog'}
          </button>
          <p>
            Use the account created in your Supabase project. Browser-only
            entries stay separate from cloud entries.
          </p>
        </form>
      )}
    </section>
  )
}
