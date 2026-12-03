import { describe, expect, it } from 'vitest'
import { dateKey, getWeekDays, parseDateKey, shiftDate, weekKey } from './dates'
import {
  filterHistory,
  loggedEntries,
  monthEntries,
  weekEntries,
} from './history'
import { createEmptyEntry } from './entry'
import { generateRecap } from './recap'
import type { Entries } from '../types'
const entries: Entries = {
  '2026-11-29': {
    ...createEmptyEntry(),
    mood: 0,
    note: 'Solved a parser bug',
    wins: ['Found the cause'],
  },
  '2026-11-30': { ...createEmptyEntry(), score: 5, built: ['Shipped Daylog'] },
  '2026-12-01': {
    ...createEmptyEntry(),
    score: 3,
    note: 'Read about Postgres',
  },
  '2026-12-02': createEmptyEntry(),
}
describe('calendar dates', () => {
  it('round-trips local date keys without UTC shifts', () => {
    expect(dateKey(parseDateKey('2026-11-30'))).toBe('2026-11-30')
    expect(dateKey(new Date(2026, 10, 30, 0, 1))).toBe('2026-11-30')
  })
  it('moves across month and leap-day boundaries', () => {
    expect(dateKey(shiftDate(parseDateKey('2026-12-01'), -1))).toBe(
      '2026-11-30',
    )
    expect(dateKey(shiftDate(parseDateKey('2024-03-01'), -1))).toBe(
      '2024-02-29',
    )
  })
  it('uses Monday weeks across years', () => {
    const date = parseDateKey('2027-01-01')
    expect(weekKey(date)).toBe('2026-12-28')
    expect(getWeekDays(date).map(dateKey)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
  })
})
describe('history and summaries', () => {
  it('sorts newest first, excludes blanks, and counts mood zero as logged', () => {
    expect(loggedEntries(entries).map((item) => item.date)).toEqual([
      '2026-12-01',
      '2026-11-30',
      '2026-11-29',
    ])
  })
  it('combines month and case-insensitive content filters', () => {
    expect(
      filterHistory(entries, '2026-11', 'PARSER').map((item) => item.date),
    ).toEqual(['2026-11-29'])
    expect(filterHistory(entries, '2026-12', 'parser')).toEqual([])
    expect(filterHistory(entries, '', 'shipped')).toHaveLength(1)
    expect(filterHistory(entries, '', '2026-12-01')).toHaveLength(1)
  })
  it('keeps month summaries separate but includes cross-month days in a week', () => {
    expect(monthEntries(entries, parseDateKey('2026-11-30'))).toHaveLength(2)
    expect(
      weekEntries(entries, parseDateKey('2026-11-30')).map((item) => item.date),
    ).toEqual(['2026-12-01', '2026-11-30'])
  })
  it('generates a recap from every logged day in the selected month', () => {
    const date = parseDateKey('2026-11-30')
    const recap = generateRecap(monthEntries(entries, date), date)
    expect(recap).toContain('I logged 2 days this month.')
    expect(recap).toContain('Shipped Daylog')
    expect(recap).toContain('Found the cause')
    expect(recap).not.toContain('Read about Postgres')
  })
})

it('ignores empty list lines in history and recap counts', () => {
  const items = loggedEntries({
    '2026-11-29': {
      ...createEmptyEntry(),
      built: ['Shipped Daylog', '', '   '],
      wins: ['  A win  ', ''],
    },
  })
  expect(items[0].entry.built).toEqual(['Shipped Daylog'])
  expect(items[0].entry.wins).toEqual(['A win'])
  expect(
    loggedEntries({
      '2026-11-29': { ...createEmptyEntry(), built: ['   ', ''] },
    }),
  ).toHaveLength(0)
})

it('shows Monday through Wednesday in all-date history across November and December', () => {
  const dailyEntries: Entries = {
    '2026-11-30': { ...createEmptyEntry(), note: 'Monday' },
    '2026-12-01': { ...createEmptyEntry(), note: 'Tuesday' },
    '2026-12-02': { ...createEmptyEntry(), note: 'Wednesday' },
  }
  expect(filterHistory(dailyEntries, '', '').map((item) => item.date)).toEqual([
    '2026-12-02',
    '2026-12-01',
    '2026-11-30',
  ])
  expect(monthEntries(dailyEntries, parseDateKey('2026-12-03'))).toHaveLength(2)
  expect(weekEntries(dailyEntries, parseDateKey('2026-12-03'))).toHaveLength(3)
})
