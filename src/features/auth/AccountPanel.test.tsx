// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { AccountPanel } from './AccountPanel'
const auth = vi.hoisted(() => ({ signInWithPassword: vi.fn() }))
vi.mock('../../lib/supabase', () => ({ supabase: { auth } }))
beforeEach(() => {
  vi.clearAllMocks()
  auth.signInWithPassword.mockResolvedValue({ error: null })
})
afterEach(cleanup)
it('shows email, password, and sign-in controls immediately for a signed-out user', () => {
  render(<AccountPanel pending={false} onError={() => {}} />)
  expect(screen.getByLabelText('Email')).toBeTruthy()
  expect(screen.getByLabelText('Password')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Sign in to Daylog' })).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Daylog account' }).id).toBe(
    'daylog-account',
  )
})
it('submits the visible form and reports sign-in failures', async () => {
  const onError = vi.fn()
  auth.signInWithPassword.mockResolvedValue({
    error: new Error('Invalid login credentials'),
  })
  render(<AccountPanel pending={false} onError={onError} />)
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'owner@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'test-password' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in to Daylog' }))
  await waitFor(() =>
    expect(onError).toHaveBeenCalledWith('Invalid login credentials'),
  )
  expect(auth.signInWithPassword).toHaveBeenCalledWith({
    email: 'owner@example.com',
    password: 'test-password',
  })
})
