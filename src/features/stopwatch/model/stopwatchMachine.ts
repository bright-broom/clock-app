// Elapsed time comes from performance.now(), not tick counts, so throttled
// ticks and system clock changes don't affect it.

export type StopwatchStatus = 'idle' | 'running' | 'paused'

export type StopwatchState = {
  status: StopwatchStatus
  elapsedMs: number
  startedAt: number | null
  // Elapsed time at each lap press, oldest first. Absent until the first lap.
  laps?: number[]
}

export type StopwatchAction =
  | { type: 'start'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'lap'; now: number }
  | { type: 'reset' }
  | { type: 'sync'; now: number }

export const STOPWATCH_TICK_MS = 100
export const MAX_LAPS = 99

export type StopwatchParts = {
  hours: string
  minutes: string
  seconds: string
  tenths: string
}

export function createStopwatchState(): StopwatchState {
  return {
    status: 'idle',
    elapsedMs: 0,
    startedAt: null,
  }
}

function normalizeInstant(now: number): number | null {
  return Number.isFinite(now) ? Math.trunc(now) : null
}

function advanceRunning(state: StopwatchState, now: number): StopwatchState {
  if (state.status !== 'running' || state.startedAt === null) {
    return state
  }

  const normalizedNow = normalizeInstant(now)
  if (normalizedNow === null || normalizedNow === state.startedAt) {
    return state
  }

  const delta = Math.max(0, normalizedNow - state.startedAt)
  return {
    ...state,
    elapsedMs: Math.min(Number.MAX_SAFE_INTEGER, state.elapsedMs + delta),
    startedAt: normalizedNow,
  }
}

export function stopwatchReducer(
  state: StopwatchState,
  action: StopwatchAction
): StopwatchState {
  switch (action.type) {
    case 'start': {
      if (state.status === 'running') {
        return state
      }

      const now = normalizeInstant(action.now)
      return now === null
        ? state
        : { ...state, status: 'running', startedAt: now }
    }

    case 'pause': {
      if (state.status !== 'running') {
        return state
      }

      const advanced = advanceRunning(state, action.now)
      return advanced === state && !Number.isFinite(action.now)
        ? state
        : { ...advanced, status: 'paused', startedAt: null }
    }

    case 'lap': {
      if (state.status !== 'running') {
        return state
      }

      const advanced = advanceRunning(state, action.now)
      const laps = advanced.laps ?? []
      return advanced.elapsedMs <= (laps.at(-1) ?? 0) || laps.length >= MAX_LAPS
        ? advanced
        : { ...advanced, laps: [...laps, advanced.elapsedMs] }
    }

    case 'reset':
      return state.status === 'idle' && state.elapsedMs === 0
        ? state
        : createStopwatchState()

    case 'sync':
      return advanceRunning(state, action.now)
  }
}

export function nextStopwatchTickDelay(elapsedMs: number): number {
  const normalized = Number.isFinite(elapsedMs)
    ? Math.max(0, Math.trunc(elapsedMs))
    : 0
  const remainder = normalized % STOPWATCH_TICK_MS

  return remainder === 0 ? STOPWATCH_TICK_MS : STOPWATCH_TICK_MS - remainder
}

export function toStopwatchParts(elapsedMs: number): StopwatchParts {
  const normalized = Number.isFinite(elapsedMs)
    ? Math.max(0, Math.trunc(elapsedMs))
    : 0
  const totalTenths = Math.floor(normalized / STOPWATCH_TICK_MS)

  return {
    hours: String(Math.floor(totalTenths / 36_000)).padStart(2, '0'),
    minutes: String(Math.floor((totalTenths % 36_000) / 600)).padStart(2, '0'),
    seconds: String(Math.floor((totalTenths % 600) / 10)).padStart(2, '0'),
    tenths: String(totalTenths % 10),
  }
}

export type Lap = {
  number: number
  durationMs: number
  mark: 'fastest' | 'slowest' | null
}

// Newest first. Fastest and slowest only mean something from three laps on.
export function toLaps(splits: number[]): Lap[] {
  const durations = splits.map(
    (split, index) => split - (splits[index - 1] ?? 0)
  )
  const fastest = Math.min(...durations)
  const slowest = Math.max(...durations)
  const comparable = durations.length >= 3 && fastest !== slowest

  return durations
    .map((durationMs, index) => ({
      number: index + 1,
      durationMs,
      mark: !comparable
        ? null
        : durationMs === fastest
          ? ('fastest' as const)
          : durationMs === slowest
            ? ('slowest' as const)
            : null,
    }))
    .reverse()
}

// 0:01.1, 12:34.5, 1:02:03.4
export function formatElapsed(elapsedMs: number): string {
  const { hours, minutes, seconds, tenths } = toStopwatchParts(elapsedMs)
  return hours === '00'
    ? `${Number(minutes)}:${seconds}.${tenths}`
    : `${Number(hours)}:${minutes}:${seconds}.${tenths}`
}
