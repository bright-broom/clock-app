// Countdown state. `now` is always passed in so this stays testable.
// remainingMs is recomputed from endsAt rather than decremented, which keeps
// it correct after sleep. A system clock change will shift it; fine for a UI timer.

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed'

export type TimerState = {
  status: TimerStatus
  durationMs: number
  endsAt: number | null
  remainingMs: number
  // Time added while running. Reset takes it off again.
  extendedMs?: number
}

export type TimerAction =
  | { type: 'setDuration'; ms: number }
  | { type: 'start'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'reset' }
  | { type: 'extend'; ms: number; now: number }
  | { type: 'sync'; now: number }

export const MAX_DURATION_MS = 24 * 60 * 60 * 1000

export const DEFAULT_DURATION_MS = 15 * 60 * 1000

// 0 is allowed so the picker can be cleared.
export function clampDuration(ms: number): number {
  if (!Number.isFinite(ms) || ms <= 0) {
    return 0
  }

  return Math.min(MAX_DURATION_MS, Math.round(ms / 1000) * 1000)
}

// Round up: a 5s countdown shows "5" for a full second.
export function toDisplaySeconds(remainingMs: number): number {
  return Math.ceil(Math.max(0, remainingMs) / 1000)
}

export type TimerParts = {
  hours: string
  minutes: string
  seconds: string
}

export function toTimerParts(remainingMs: number): TimerParts {
  const totalSeconds = toDisplaySeconds(remainingMs)

  return {
    hours: padZero(Math.floor(totalSeconds / 3600)),
    minutes: padZero(Math.floor((totalSeconds % 3600) / 60)),
    seconds: padZero(totalSeconds % 60),
  }
}

// Wait until the displayed second changes, aligned to endsAt.
export function nextTickDelay(remainingMs: number): number {
  if (remainingMs <= 0) {
    return 0
  }

  return remainingMs % 1000 || 1000
}

export function createTimerState(
  durationMs: number = DEFAULT_DURATION_MS
): TimerState {
  const duration = clampDuration(durationMs)

  return {
    status: 'idle',
    durationMs: duration,
    endsAt: null,
    remainingMs: duration,
  }
}

export function timerReducer(
  state: TimerState,
  action: TimerAction
): TimerState {
  switch (action.type) {
    case 'setDuration': {
      if (state.status === 'running') {
        return state
      }

      const durationMs = clampDuration(action.ms)

      if (state.status === 'idle' && durationMs === state.durationMs) {
        return state
      }

      return createTimerState(durationMs)
    }

    case 'start': {
      if (state.status === 'running') {
        return state
      }

      // paused resumes; idle/completed start over from the full duration
      const target =
        state.status === 'paused'
          ? state.remainingMs
          : state.durationMs - (state.extendedMs ?? 0)

      if (target <= 0) {
        return state
      }

      return {
        ...(state.status === 'completed' && state.extendedMs
          ? createTimerState(state.durationMs - state.extendedMs)
          : state),
        status: 'running',
        endsAt: action.now + target,
        remainingMs: target,
      }
    }

    case 'pause': {
      if (state.status !== 'running' || state.endsAt === null) {
        return state
      }

      const remainingMs = Math.max(0, state.endsAt - action.now)

      if (remainingMs === 0) {
        return toCompleted(state)
      }

      return { ...state, status: 'paused', endsAt: null, remainingMs }
    }

    case 'reset': {
      if (state.status === 'idle' && state.remainingMs === state.durationMs) {
        return state
      }

      return createTimerState(state.durationMs - (state.extendedMs ?? 0))
    }

    case 'extend': {
      if (state.status === 'idle') {
        return state
      }

      const remainingMs =
        state.status === 'running' && state.endsAt !== null
          ? Math.max(0, state.endsAt - action.now)
          : state.remainingMs
      const added = Math.min(action.ms, MAX_DURATION_MS - state.durationMs)

      if (added <= 0) {
        return state
      }

      const extended = {
        ...state,
        durationMs: state.durationMs + added,
        extendedMs: (state.extendedMs ?? 0) + added,
        remainingMs: remainingMs + added,
      }

      return state.status === 'paused'
        ? extended
        : {
            ...extended,
            status: 'running',
            endsAt: action.now + remainingMs + added,
          }
    }

    case 'sync': {
      if (state.status !== 'running' || state.endsAt === null) {
        return state
      }

      const remainingMs = Math.max(0, state.endsAt - action.now)

      if (remainingMs === 0) {
        return toCompleted(state)
      }

      // same second -> return the same object to avoid re-renders
      if (
        toDisplaySeconds(remainingMs) === toDisplaySeconds(state.remainingMs)
      ) {
        return state
      }

      return { ...state, remainingMs }
    }
  }
}

export type PersistedTimer = {
  status: TimerStatus
  durationMs: number
  endsAt: number | null
  extendedMs?: number
}

export function toPersistedTimer(state: TimerState): PersistedTimer {
  return {
    status: state.status,
    durationMs: state.durationMs,
    endsAt: state.status === 'paused' ? state.remainingMs : state.endsAt,
    ...(state.extendedMs ? { extendedMs: state.extendedMs } : {}),
  }
}

// Returns null for anything that doesn't look right; caller starts fresh.
export function parsePersistedTimer(
  raw: unknown,
  now: number
): TimerState | null {
  if (typeof raw !== 'object' || raw === null) {
    return null
  }

  const candidate = raw as Record<string, unknown>
  const status = candidate.status
  const durationMs = clampDuration(
    typeof candidate.durationMs === 'number' ? candidate.durationMs : 0
  )

  if (!isTimerStatus(status) || durationMs === 0) {
    return null
  }

  const extendedMs = candidate.extendedMs
  const base: TimerState = {
    ...createTimerState(durationMs),
    ...(typeof extendedMs === 'number' &&
    extendedMs > 0 &&
    extendedMs < durationMs
      ? { extendedMs }
      : {}),
  }

  if (status === 'idle') {
    return createTimerState(durationMs)
  }

  if (status === 'completed') {
    return toCompleted(base)
  }

  const endsAt = candidate.endsAt

  if (typeof endsAt !== 'number' || !Number.isFinite(endsAt)) {
    return null
  }

  if (status === 'paused') {
    if (endsAt <= 0 || endsAt > durationMs) {
      return null
    }

    return { ...base, status: 'paused', endsAt: null, remainingMs: endsAt }
  }

  const remainingMs = endsAt - now

  // more left than the duration -> the clock moved; drop it
  if (remainingMs > durationMs) {
    return null
  }

  if (remainingMs <= 0) {
    return toCompleted(base)
  }

  return { ...base, status: 'running', endsAt, remainingMs }
}

function toCompleted(state: TimerState): TimerState {
  return { ...state, status: 'completed', endsAt: null, remainingMs: 0 }
}

function isTimerStatus(value: unknown): value is TimerStatus {
  return (
    value === 'idle' ||
    value === 'running' ||
    value === 'paused' ||
    value === 'completed'
  )
}

function padZero(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}
