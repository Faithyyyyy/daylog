// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { SaveBar } from './SaveBar'
const props = {
  cloud: false,
  cloudConfigured: true,
  cloudReady: false,
  pending: false,
  loading: false,
  saving: false,
  error: '',
  storageError: '',
  message: '',
  onSave: () => {},
  onRetry: () => {},
  onExport: () => {},
}
afterEach(cleanup)
it('provides a direct sign-in link beside save controls when Supabase is configured', () => {
  render(<SaveBar {...props} />)
  expect(
    screen
      .getByRole('link', { name: 'Sign in for cloud storage' })
      .getAttribute('href'),
  ).toBe('#daylog-account')
})
it('does not suggest signing in when deployment configuration is missing', () => {
  render(<SaveBar {...props} cloudConfigured={false} />)
  expect(
    screen.getByText(
      'Saved in this browser · Supabase is not configured in this deployment',
    ),
  ).toBeTruthy()
  expect(
    screen.queryByRole('link', { name: 'Sign in for cloud storage' }),
  ).toBeNull()
})
