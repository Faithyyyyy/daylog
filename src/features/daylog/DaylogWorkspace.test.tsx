// @vitest-environment jsdom
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import type { DaylogDocument, View } from './types'
import { DaylogWorkspace } from './DaylogWorkspace'
import { parseDateKey } from './utils/dates'
import { createEmptyEntry } from './utils/entry'

const repository = vi.hoisted(() => ({
  loadDaylog: vi.fn(),
  saveDaylog: vi.fn(),
}))
vi.mock('./services/daylogRepository', () => repository)
const onSavingChange = () => {}

function WorkspaceHarness() {
  const [tab, setTab] = useState<View>('today')
  const [date, setDate] = useState(() => parseDateKey('2026-11-29'))
  return (
    <>
      <button onClick={() => setTab('history')}>View history</button>
      <DaylogWorkspace
        userId="test-owner"
        tab={tab}
        date={date}
        onDateChange={setDate}
        onOpenDay={(day) => {
          setDate(day)
          setTab('today')
        }}
        onSavingChange={onSavingChange}
      />
    </>
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  repository.loadDaylog.mockResolvedValue({
    entries: {},
    reflections: {},
    drafts: {},
  })
  repository.saveDaylog.mockImplementation(
    async (_userId: string, document: DaylogDocument) => ({
      document: structuredClone(document),
      verifiedAt: new Date().toISOString(),
    }),
  )
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

async function waitForEditor() {
  await waitFor(() =>
    expect(
      (screen.getByLabelText('What did you build?') as HTMLTextAreaElement)
        .disabled,
    ).toBe(false),
  )
  await waitFor(() =>
    expect(
      screen
        .getByRole('button', { name: 'Save changes' })
        .hasAttribute('disabled'),
    ).toBe(false),
  )
}
function field(label: string) {
  return screen.getByLabelText(label) as HTMLTextAreaElement
}

describe('opening saved entries from History', () => {
  it('saves all list text without an Add click, then restores every field from cloud on reopening', async () => {
    const app = render(<WorkspaceHarness />)
    await waitForEditor()
    fireEvent.change(field('What did you build?'), {
      target: { value: 'Built the dashboard\nFixed navigation' },
    })
    fireEvent.change(field("Today's wins"), {
      target: { value: 'Finished the release' },
    })
    fireEvent.change(field('Ls & lessons'), {
      target: { value: 'Forgot a test\nCheck before shipping' },
    })
    fireEvent.change(field('The hardest problem'), {
      target: { value: 'Solved a date mismatch' },
    })
    fireEvent.change(field('Write about your day'), {
      target: { value: 'A productive Sunday' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Good' }))
    fireEvent.click(screen.getByRole('button', { name: '4' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Saved to Supabase and verified')

    const [owner, saved, pending] = repository.saveDaylog.mock.calls[0] as [
      string,
      DaylogDocument,
      { entries: string[] },
    ]
    expect(owner).toBe('test-owner')
    expect(pending.entries).toEqual(['2026-11-29'])
    expect(saved.entries['2026-11-29']).toEqual({
      mood: 3,
      score: 4,
      built: ['Built the dashboard', 'Fixed navigation'],
      wins: ['Finished the release'],
      losses: ['Forgot a test', 'Check before shipping'],
      problem: 'Solved a date mismatch',
      note: 'A productive Sunday',
    })

    // A fresh mount with an empty browser cache proves the inputs are restored from cloud data.
    app.unmount()
    localStorage.clear()
    repository.loadDaylog.mockResolvedValue(saved)
    render(<WorkspaceHarness />)
    await waitForEditor()
    fireEvent.click(screen.getByRole('button', { name: 'View history' }))
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Open log for November 29, 2026',
      }),
    )
    expect(field('What did you build?').value).toBe(
      'Built the dashboard\nFixed navigation',
    )
    expect(field("Today's wins").value).toBe('Finished the release')
    expect(field('Ls & lessons').value).toBe(
      'Forgot a test\nCheck before shipping',
    )
    expect(field('The hardest problem').value).toBe('Solved a date mismatch')
    expect(field('Write about your day').value).toBe('A productive Sunday')
    expect(
      screen.getByRole('button', { name: 'Good' }).getAttribute('aria-pressed'),
    ).toBe('true')
    expect(
      screen.getByRole('button', { name: '4' }).getAttribute('aria-pressed'),
    ).toBe('true')
  })

  it('switches list inputs between dates without leaking or dropping their text', async () => {
    render(<WorkspaceHarness />)
    await waitForEditor()
    fireEvent.change(field('What did you build?'), {
      target: { value: 'Sunday build' },
    })
    fireEvent.change(field("Today's wins"), { target: { value: 'Sunday win' } })
    fireEvent.change(field('Ls & lessons'), {
      target: { value: 'Sunday lesson' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Next day' }))
    expect(field('What did you build?').value).toBe('')
    expect(field("Today's wins").value).toBe('')
    expect(field('Ls & lessons').value).toBe('')
    fireEvent.change(field('What did you build?'), {
      target: { value: 'Monday build' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'View history' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Open log for November 29, 2026' }),
    )
    expect(field('What did you build?').value).toBe('Sunday build')
    expect(field("Today's wins").value).toBe('Sunday win')
    expect(field('Ls & lessons').value).toBe('Sunday lesson')
    fireEvent.click(screen.getByRole('button', { name: 'Next day' }))
    expect(field('What did you build?').value).toBe('Monday build')
  })

  it('does not count empty list lines as a logged day', async () => {
    repository.loadDaylog.mockResolvedValue({
      entries: {
        '2026-11-29': {
          ...createEmptyEntry(),
          built: ['', '   '],
          wins: [''],
          losses: [''],
        },
      },
      reflections: {},
      drafts: {},
    })
    render(<WorkspaceHarness />)
    await waitForEditor()
    fireEvent.click(screen.getByRole('button', { name: 'View history' }))
    expect(
      screen.queryByRole('button', { name: 'Open log for November 29, 2026' }),
    ).toBeNull()
    expect(screen.getByText('Your story starts with one day')).toBeTruthy()
  })
})

it('shows whether the selected day is stored remotely and preserves edits when refreshing', async () => {
  const remote = {
    entries: {
      '2026-11-29': { ...createEmptyEntry(), note: 'Fetched from cloud' },
    },
    reflections: {},
    drafts: {},
  }
  repository.loadDaylog.mockResolvedValue(remote)
  render(<WorkspaceHarness />)
  await waitForEditor()
  expect(screen.getByText('2026-11-29 · Saved in Supabase')).toBeTruthy()
  expect(screen.getByText(/1 logged days fetched from Supabase/)).toBeTruthy()
  fireEvent.change(field('Write about your day'), {
    target: { value: 'New local edit' },
  })
  expect(screen.getByText(/new changes waiting to save/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Refresh from Supabase' }))
  await waitForEditor()
  expect(field('Write about your day').value).toBe('New local edit')
})

it('retains pending changes and reports a verification failure without a success message', async () => {
  repository.saveDaylog.mockRejectedValue(
    new Error('Could not verify the saved entry'),
  )
  render(<WorkspaceHarness />)
  await waitForEditor()
  fireEvent.change(field('Write about your day'), {
    target: { value: 'Keep my draft' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await screen.findByText('Could not verify the saved entry')
  expect(screen.queryByText('Saved to Supabase and verified')).toBeNull()
  expect(
    screen.getByText('2026-11-29 · Not saved to Supabase yet'),
  ).toBeTruthy()
  expect(field('Write about your day').value).toBe('Keep my draft')
})

it('never reports cloud logs as up to date when the initial fetch failed', async () => {
  repository.loadDaylog.mockRejectedValue(new Error('Network unavailable'))
  render(<WorkspaceHarness />)
  await screen.findByText('Network unavailable')
  expect(screen.queryByText('Your cloud logs are up to date')).toBeNull()
  expect(screen.getByText(/Cloud connection not verified/)).toBeTruthy()
})

it('refreshes cloud history on focus without losing a laptop-only Tuesday draft', async () => {
  const cloudBefore = {
    entries: {
      '2026-11-30': { ...createEmptyEntry(), note: 'Monday cloud entry' },
      '2026-12-03': { ...createEmptyEntry(), note: 'Thursday cloud entry' },
    },
    reflections: {},
    drafts: {},
  }
  repository.loadDaylog.mockResolvedValue(cloudBefore)
  render(<WorkspaceHarness />)
  await waitForEditor()
  fireEvent.click(screen.getByRole('button', { name: 'Next day' }))
  fireEvent.click(screen.getByRole('button', { name: 'Next day' }))
  fireEvent.change(field('Write about your day'), {
    target: { value: 'Tuesday laptop draft' },
  })
  repository.loadDaylog.mockResolvedValue({
    ...cloudBefore,
    entries: {
      ...cloudBefore.entries,
      '2026-12-02': { ...createEmptyEntry(), note: 'Wednesday saved on phone' },
    },
  })
  fireEvent(window, new Event('focus'))
  await waitFor(() => expect(repository.loadDaylog).toHaveBeenCalledTimes(2))
  await waitFor(() =>
    expect(
      screen.getByText(/3 logged days fetched from Supabase/),
    ).toBeTruthy(),
  )
  expect(field('Write about your day').value).toBe('Tuesday laptop draft')
  fireEvent.click(screen.getByRole('button', { name: 'View history' }))
  await screen.findByRole('button', { name: 'Open log for December 2, 2026' })
  expect(
    screen.getByRole('button', { name: 'Open log for December 1, 2026' })
      .textContent,
  ).toContain('Only on this device')
  expect(
    screen.getByRole('button', { name: 'Open log for December 2, 2026' })
      .textContent,
  ).toContain('Saved in Supabase')
  expect(
    screen.getByRole('button', { name: 'Open log for November 30, 2026' }),
  ).toBeTruthy()
  expect(
    screen.getByRole('button', { name: 'Open log for December 3, 2026' }),
  ).toBeTruthy()
})

it('ignores a stale background response that arrives after a verified save', async () => {
  render(<WorkspaceHarness />)
  await waitForEditor()
  fireEvent.change(field('Write about your day'), {
    target: { value: 'The verified version' },
  })
  let finishRead!: (value: DaylogDocument) => void
  repository.loadDaylog.mockImplementationOnce(
    () =>
      new Promise<DaylogDocument>((resolve) => {
        finishRead = resolve
      }),
  )
  fireEvent(window, new Event('focus'))
  await waitFor(() => expect(repository.loadDaylog).toHaveBeenCalledTimes(2))
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await screen.findByText('Saved to Supabase and verified')
  await act(async () =>
    finishRead({ entries: {}, reflections: {}, drafts: {} }),
  )
  expect(field('Write about your day').value).toBe('The verified version')
  expect(screen.getByText('2026-11-29 · Saved in Supabase')).toBeTruthy()
})
