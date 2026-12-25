import { describe, expect, it } from 'vitest'

import {
  createTimerState,
  MAX_DURATION_MS,
  parsePersistedTimer,
  timerReducer,
  toPersistedTimer,
  type TimerState,
} from './timerMachine'

const NOW = 1_700_000_000_000
const MINUTE = 60_000

function running(ms = 3 * MINUTE): TimerState {
  return timerReducer(createTimerState(ms), { type: 'start', now: NOW })
}

describe('adding time', () => {
  it('moves the deadline and comes off again on reset', () => {
    const extended = timerReducer(running(), {
      type: 'extend',
      ms: MINUTE,
      now: NOW + 1000,
    })

    expect(extended).toMatchObject({
      endsAt: NOW + 4 * MINUTE,
      durationMs: 4 * MINUTE,
    })
    expect(timerReducer(extended, { type: 'reset' })).toEqual(
      createTimerState(3 * MINUTE)
    )
  })

  it('starts a finished timer from its own length', () => {
    let state = timerReducer(running(), {
      type: 'extend',
      ms: MINUTE,
      now: NOW,
    })
    state = timerReducer(state, { type: 'sync', now: NOW + 4 * MINUTE })
    expect(state.status).toBe('completed')

    state = timerReducer(state, { type: 'start', now: NOW + 5 * MINUTE })
    expect(state).toMatchObject({
      status: 'running',
      durationMs: 3 * MINUTE,
      endsAt: NOW + 8 * MINUTE,
    })
  })

  it('survives a reload', () => {
    const extended = timerReducer(running(), {
      type: 'extend',
      ms: MINUTE,
      now: NOW,
    })
    expect(parsePersistedTimer(toPersistedTimer(extended), NOW)).toEqual(
      extended
    )
  })

  it('does nothing when idle or already at the maximum', () => {
    const idle = createTimerState(MINUTE)
    const full = running(MAX_DURATION_MS)
    const extend = { type: 'extend', ms: MINUTE, now: NOW } as const

    expect(timerReducer(idle, extend)).toBe(idle)
    expect(timerReducer(full, extend)).toBe(full)
  })
})
