import type { Program, WorkoutLog } from './types'

export const weekdayOptions = [
  { value: 1, short: 'L', label: 'Lundi' },
  { value: 2, short: 'M', label: 'Mardi' },
  { value: 3, short: 'M', label: 'Mercredi' },
  { value: 4, short: 'J', label: 'Jeudi' },
  { value: 5, short: 'V', label: 'Vendredi' },
  { value: 6, short: 'S', label: 'Samedi' },
  { value: 7, short: 'D', label: 'Dimanche' }
]

const preferredOrder = [1, 3, 5, 2, 4, 6, 7]
export const defaultWeekdays = (count: number) => preferredOrder.slice(0, Math.min(7, Math.max(1, count))).sort((a, b) => a - b)
export const programWeekdays = (program: Program) => program.weekdays?.length ? program.weekdays : defaultWeekdays(program.daysPerWeek)

export function weekDates(today = new Date()) {
  const monday = new Date(today)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  return weekdayOptions.map((day, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return { ...day, date, key: date.toLocaleDateString('sv-SE') }
  })
}

export const loggedDayKeys = (logs: WorkoutLog[]) => new Set(logs.map(log => new Date(log.endedAt).toLocaleDateString('sv-SE')))
