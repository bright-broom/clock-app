import type { Locale } from '../i18n'

const DAY_MS = 24 * 60 * 60 * 1000

const partsCache = new Map<string, Intl.DateTimeFormat>()

type WallTime = { dayNumber: number; minutes: number }

// Wall-clock reading of an instant in a zone. dayNumber counts whole days, so
// two readings can be compared across zones.
export function wallTimeInZone(date: Date, timeZone: string): WallTime {
  let formatter = partsCache.get(timeZone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    })
    partsCache.set(timeZone, formatter)
  }

  const read: Record<string, number> = {}
  for (const { type, value } of formatter.formatToParts(date)) {
    read[type] = Number(value)
  }

  return {
    dayNumber:
      Date.UTC(read.year ?? 0, (read.month ?? 1) - 1, read.day ?? 1) / DAY_MS,
    minutes: (read.hour ?? 0) * 60 + (read.minute ?? 0),
  }
}

export function dayProgressInZone(date: Date, timeZone: string): number {
  return wallTimeInZone(date, timeZone).minutes / (24 * 60)
}

// Minutes `timeZone` is ahead of `baseTimeZone` at that instant.
export function zoneDifferenceMinutes(
  date: Date,
  timeZone: string,
  baseTimeZone: string
): number {
  const zone = wallTimeInZone(date, timeZone)
  const base = wallTimeInZone(date, baseTimeZone)
  return (
    (zone.dayNumber - base.dayNumber) * 24 * 60 + zone.minutes - base.minutes
  )
}

// -1 yesterday, 0 same day, 1 tomorrow.
export function dayOffset(
  date: Date,
  timeZone: string,
  baseDate: Date,
  baseTimeZone: string
): number {
  return (
    wallTimeInZone(date, timeZone).dayNumber -
    wallTimeInZone(baseDate, baseTimeZone).dayNumber
  )
}

export function formatClockInZone(
  date: Date,
  locale: Locale,
  timeZone: string,
  hour12: boolean
): string {
  return new Intl.DateTimeFormat(locale, {
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: hour12 ? 'h12' : 'h23',
    timeZone,
  }).format(date)
}

export function formatDayPeriod(
  date: Date,
  locale: Locale,
  timeZone: string
): string {
  return (
    new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      hourCycle: 'h12',
      timeZone,
    })
      .formatToParts(date)
      .find((part) => part.type === 'dayPeriod')?.value ?? ''
  )
}
