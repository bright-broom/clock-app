import type { StopwatchState } from './stopwatchMachine'

const STORAGE_KEY = 'clock-app:stopwatch:v1'

export function parseStoredStopwatch(
  raw: string | null,
  now: number
): StopwatchState | null {
  if (!raw) return null

  let candidate: Partial<StopwatchState>
  try {
    candidate = JSON.parse(raw) as Partial<StopwatchState>
  } catch {
    return null
  }

  const { status, elapsedMs, startedAt } = candidate ?? {}
  if (
    typeof elapsedMs !== 'number' ||
    !Number.isSafeInteger(elapsedMs) ||
    elapsedMs < 0
  ) {
    return null
  }

  if (status === 'paused') {
    return { status, elapsedMs, startedAt: null }
  }

  // started in the future -> the clock moved; drop it
  if (
    status === 'running' &&
    typeof startedAt === 'number' &&
    Number.isSafeInteger(startedAt) &&
    startedAt <= now
  ) {
    return { status, elapsedMs, startedAt }
  }

  return null
}

export function readStoredStopwatch(now: number): StopwatchState | null {
  try {
    return parseStoredStopwatch(window.localStorage.getItem(STORAGE_KEY), now)
  } catch {
    return null
  }
}

export function writeStoredStopwatch(state: StopwatchState) {
  try {
    if (state.status === 'idle') {
      window.localStorage.removeItem(STORAGE_KEY)
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    }
  } catch {
    // storage unavailable — keep going in memory
  }
}
