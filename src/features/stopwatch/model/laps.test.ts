import { describe, expect, it } from 'vitest'

import {
  createStopwatchState,
  formatElapsed,
  MAX_LAPS,
  stopwatchReducer,
  toLaps,
} from './stopwatchMachine'
import { parseStoredStopwatch } from './stopwatchStorage'

const NOW = 1_700_000_000_000

describe('laps', () => {
  it('records laps only while running and clears them on reset', () => {
    const idle = createStopwatchState()
    expect(stopwatchReducer(idle, { type: 'lap', now: NOW })).toBe(idle)

    let state = stopwatchReducer(idle, { type: 'start', now: NOW })
    state = stopwatchReducer(state, { type: 'lap', now: NOW + 1000 })
    state = stopwatchReducer(state, { type: 'lap', now: NOW + 1000 })
    state = stopwatchReducer(state, { type: 'lap', now: NOW + 3500 })
    expect(state.laps).toEqual([1000, 3500])
    expect(stopwatchReducer(state, { type: 'reset' }).laps).toBeUndefined()
  })

  it('stops at the limit', () => {
    let state = stopwatchReducer(createStopwatchState(), {
      type: 'start',
      now: NOW,
    })
    for (let i = 1; i <= MAX_LAPS + 5; i += 1) {
      state = stopwatchReducer(state, { type: 'lap', now: NOW + i })
    }
    expect(state.laps).toHaveLength(MAX_LAPS)
  })

  it('marks the fastest and slowest from three laps on', () => {
    expect(toLaps([1000, 1500]).every(({ mark }) => mark === null)).toBe(true)
    expect(toLaps([1000, 1500, 4000])).toEqual([
      { number: 3, durationMs: 2500, mark: 'slowest' },
      { number: 2, durationMs: 500, mark: 'fastest' },
      { number: 1, durationMs: 1000, mark: null },
    ])
  })

  it('restores saved laps and drops impossible ones', () => {
    const stored = (laps: unknown) =>
      parseStoredStopwatch(
        JSON.stringify({ status: 'paused', elapsedMs: 5000, laps }),
        NOW
      )?.laps
    expect(stored([1000, 4000])).toEqual([1000, 4000])
    expect(stored([4000, 1000])).toBeUndefined()
    expect(stored([9000])).toBeUndefined()
    expect(stored('x')).toBeUndefined()
  })

  it('leaves out empty hours', () => {
    expect(formatElapsed(1100)).toBe('0:01.1')
    expect(formatElapsed(3_723_400)).toBe('1:02:03.4')
  })
})
