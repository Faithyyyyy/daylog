export function getMonthDetails(date: Date) {
  return {
    month: date.toLocaleDateString('en', { month: 'long' }),
    today: date.getDate(),
    monthLength: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate(),
  }
}
export function getWeekDays(date: Date) {
  const monday = new Date(date)
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + index)
    return day
  })
}

// Build keys from local calendar parts; UTC conversion can change the day.
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function parseDateKey(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}
export function monthKey(date: Date): string {
  return dateKey(date).slice(0, 7)
}
export function weekKey(date: Date): string {
  return dateKey(getWeekDays(date)[0])
}
export function shiftDate(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}
