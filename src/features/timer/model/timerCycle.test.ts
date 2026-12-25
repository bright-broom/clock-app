import { describe, expect, it } from 'vitest'

import {
  cycleBells,
  cycleDuration,
  cyclePhaseAt,
  DEFAULT_CYCLE,
  parseCycle,
} from './timerCycle'

const MINUTE = 60_000
const cycle = { focusMs: 5 * MINUTE, restMs: MINUTE, rounds: 3 }

describe('timerCycle', () => {
  it('has no rest after the last round', () => {
    expect(cycleDuration(cycle)).toBe(17 * MINUTE)
    expect(cycleDuration(DEFAULT_CYCLE)).toBe(115 * MINUTE)
  })

  it.each([
    [0, 'focus', 1, 5 * MINUTE],
    [5 * MINUTE - 1, 'focus', 1, 1],
    [5 * MINUTE, 'rest', 1, MINUTE],
    [6 * MINUTE, 'focus', 2, 5 * MINUTE],
    [12 * MINUTE, 'focus', 3, 5 * MINUTE],
    [17 * MINUTE, 'focus', 3, 0],
    [99 * MINUTE, 'focus', 3, 0],
  ])('at %i ms is %s of round %i', (elapsed, kind, round, remainingMs) => {
    expect(cyclePhaseAt(cycle, elapsed)).toMatchObject({
      kind,
      round,
      remainingMs,
    })
  })

  it('rings at every change before the end', () => {
    expect(cycleBells(cycle, 17 * MINUTE)).toEqual([
      { at: 5 * MINUTE, next: 'rest' },
      { at: 6 * MINUTE, next: 'focus' },
      { at: 11 * MINUTE, next: 'rest' },
      { at: 12 * MINUTE, next: 'focus' },
    ])
  })

  it('rejects saved values outside the limits', () => {
    expect(parseCycle(cycle)).toEqual(cycle)
    expect(parseCycle({ ...cycle, rounds: 0 })).toBeNull()
    expect(parseCycle({ ...cycle, restMs: 1.5 })).toBeNull()
    expect(parseCycle(null)).toBeNull()
  })
})
