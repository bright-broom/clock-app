import { MAX_LAPS, type StopwatchState } from './stopwatchMachine'

const STORAGE_KEY = 'clock-app:stopwatch:v1'

function parseLaps(value: unknown, elapsedMs: number): { laps?: number[] } {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LAPS) {
    return {}
  }

  const ascending = value.every(
    (lap, index) =>
      Number.isSafeInteger(lap) &&
      lap > (index === 0 ? 0 : value[index - 1]) &&
      lap <= elapsedMs
  )
  return ascending ? { laps: value as number[] } : {}
}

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

  const laps = parseLaps(candidate.laps, elapsedMs)

  if (status === 'paused') {
    return { status, elapsedMs, startedAt: null, ...laps }
  }

  // started in the future -> the clock moved; drop it
  if (
    status === 'running' &&
    typeof startedAt === 'number' &&
    Number.isSafeInteger(startedAt) &&
    startedAt <= now
  ) {
    return { status, elapsedMs, startedAt, ...laps }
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
