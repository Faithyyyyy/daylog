// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useEntryDate } from './useEntryDate'
import { dateKey, parseDateKey } from '../utils/dates'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 10, 30, 23, 59, 59))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('daily entry date selection', () => {
  it('moves the Today editor to a new date at midnight', () => {
    const { result } = renderHook(useEntryDate)
    expect(dateKey(result.current.date)).toBe('2026-11-30')
    act(() => vi.advanceTimersByTime(1100))
    expect(dateKey(result.current.date)).toBe('2026-12-01')
  })
  it('refreshes Today when returning to a tab after several days', () => {
    const { result } = renderHook(useEntryDate)
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 3, 9))
      window.dispatchEvent(new Event('focus'))
    })
    expect(dateKey(result.current.date)).toBe('2026-12-03')
  })
  it('keeps an intentionally selected historical day when the calendar changes', () => {
    const { result } = renderHook(useEntryDate)
    act(() => result.current.selectDate(parseDateKey('2026-11-28')))
    act(() => vi.advanceTimersByTime(1100))
    expect(dateKey(result.current.date)).toBe('2026-11-28')
  })
  it('goes to the real current date after opening a past entry', () => {
    const { result } = renderHook(useEntryDate)
    act(() => result.current.selectDate(parseDateKey('2026-11-28')))
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 3, 9))
      result.current.goToToday()
    })
    expect(dateKey(result.current.date)).toBe('2026-12-03')
  })
})
