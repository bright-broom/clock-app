import { describe, expect, it } from 'vitest'

import {
  dayBand,
  daylight,
  formatDifference,
  instantAt,
  minutesFromRatio,
  startOfDay,
} from './daySelection'

describe('day selection', () => {
  it('starts the day at local midnight', () => {
    const now = new Date('2024-01-15T01:30:45.000Z')
    const start = startOfDay(now, 'Asia/Tokyo')

    expect(start.toISOString()).toBe('2024-01-14T15:00:00.000Z')
    expect(instantAt(start, 630).toISOString()).toBe('2024-01-15T01:30:00.000Z')
  })

  it('snaps a position to five minutes and stays inside the day', () => {
    expect(minutesFromRatio(0.5)).toBe(720)
    expect(minutesFromRatio(0.5012)).toBe(720)
    expect(minutesFromRatio(-1)).toBe(0)
    expect(minutesFromRatio(2)).toBe(1435)
  })

  it('is bright at midday and dark at midnight', () => {
    expect(daylight(720)).toBe(1)
    expect(daylight(0)).toBe(0)
    expect(daylight(360)).toBeCloseTo(0.5)
  })

  it('shifts the band by the time difference', () => {
    const start = new Date('2024-01-14T15:00:00.000Z')
    expect(dayBand(start, 'Asia/Tokyo')).toMatch(
      /^linear-gradient\(90deg, color-mix\(in srgb, hsl\(var\(--color-day\)\) 0%/
    )
    expect(dayBand(start, 'Europe/London')).not.toBe(
      dayBand(start, 'Asia/Tokyo')
    )
  })

  it('writes differences with a sign and minutes only when needed', () => {
    expect(formatDifference(0)).toBeNull()
    expect(formatDifference(540)).toBe('+9')
    expect(formatDifference(-210)).toBe('−3:30')
  })
})
