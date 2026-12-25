import { wallTimeInZone } from '@/lib/time'

export const DAY_MINUTES = 24 * 60
export const STEP_MINUTES = 5

const MINUTE_MS = 60_000

// The bands show today in the viewer's own zone, midnight to midnight.
export function startOfDay(now: Date, timeZone: string): Date {
  const minute = Math.floor(now.getTime() / MINUTE_MS) * MINUTE_MS
  return new Date(minute - wallTimeInZone(now, timeZone).minutes * MINUTE_MS)
}

export function instantAt(dayStart: Date, minutes: number): Date {
  return new Date(dayStart.getTime() + minutes * MINUTE_MS)
}

export function minutesFromRatio(ratio: number): number {
  const minutes =
    Math.round((ratio * DAY_MINUTES) / STEP_MINUTES) * STEP_MINUTES
  return Math.min(DAY_MINUTES - STEP_MINUTES, Math.max(0, minutes))
}

// 1 at midday, 0 at night, with soft edges around 6:00 and 18:00.
export function daylight(minutesOfDay: number): number {
  const height = Math.cos(((minutesOfDay - 720) / DAY_MINUTES) * 2 * Math.PI)
  return Math.min(1, Math.max(0, height / 0.5 + 0.5))
}

export function dayBand(dayStart: Date, timeZone: string): string {
  const stops = Array.from({ length: 25 }, (_, hour) => {
    const { minutes } = wallTimeInZone(instantAt(dayStart, hour * 60), timeZone)
    const share = Math.round(daylight(minutes) * 100)
    const position = ((hour / 24) * 100).toFixed(2)
    return `color-mix(in srgb, hsl(var(--color-day)) ${share}%, hsl(var(--color-night))) ${position}%`
  })
  return `linear-gradient(90deg, ${stops.join(', ')})`
}

// +9, -3:30, +5:45. Null when there is no difference.
export function formatDifference(minutes: number): string | null {
  if (minutes === 0) return null

  const absolute = Math.abs(minutes)
  const rest = absolute % 60
  return `${minutes > 0 ? '+' : '−'}${Math.floor(absolute / 60)}${
    rest ? `:${String(rest).padStart(2, '0')}` : ''
  }`
}
