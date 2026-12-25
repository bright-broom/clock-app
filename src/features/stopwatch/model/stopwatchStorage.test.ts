import { describe, expect, it } from 'vitest'

import { createStopwatchState, stopwatchReducer } from './stopwatchMachine'
import {
  parseStoredStopwatch,
  readStoredStopwatch,
  writeStoredStopwatch,
} from './stopwatchStorage'

const NOW = 1_700_000_000_000

describe('stopwatchStorage', () => {
  it('restores a running stopwatch and catches up', () => {
    const running = stopwatchReducer(createStopwatchState(), {
      type: 'start',
      now: NOW,
    })
    writeStoredStopwatch(running)

    const restored = readStoredStopwatch(NOW + 60_000)
    expect(restored).toEqual(running)
    expect(
      stopwatchReducer(restored!, { type: 'sync', now: NOW + 60_000 }).elapsedMs
    ).toBe(60_000)
  })

  it('restores a paused stopwatch and forgets a reset one', () => {
    writeStoredStopwatch({ status: 'paused', elapsedMs: 1234, startedAt: null })
    expect(readStoredStopwatch(NOW)?.elapsedMs).toBe(1234)

    writeStoredStopwatch(createStopwatchState())
    expect(readStoredStopwatch(NOW)).toBeNull()
  })

  it.each([
    null,
    '{',
    'null',
    '{"status":"running","elapsedMs":-1,"startedAt":1}',
    '{"status":"running","elapsedMs":0,"startedAt":null}',
    `{"status":"running","elapsedMs":0,"startedAt":${NOW + 1}}`,
    '{"status":"idle","elapsedMs":0,"startedAt":null}',
  ])('ignores %s', (raw) => {
    expect(parseStoredStopwatch(raw, NOW)).toBeNull()
  })
})
