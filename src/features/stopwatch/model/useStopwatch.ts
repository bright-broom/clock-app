'use client'

import { useSyncExternalStore } from 'react'

import { isNativeApp } from '@/lib/native'

import {
  createStopwatchState,
  nextStopwatchTickDelay,
  stopwatchReducer,
  type StopwatchAction,
  type StopwatchState,
} from './stopwatchMachine'
import { readStoredStopwatch, writeStoredStopwatch } from './stopwatchStorage'

// Survives route changes. On the web a full reload resets it on purpose; the
// iOS app saves it because the system may end a backgrounded app at any time.

const initialState = createStopwatchState()

let state: StopwatchState = initialState
let listeners = new Set<() => void>()
let timeoutId: ReturnType<typeof setTimeout> | null = null
let listening = false
let hydrated = false

function now(): number {
  // performance.now() can stop while an iPhone sleeps and restarts with the app.
  if (isNativeApp) return Date.now()

  return globalThis.performance?.now() ?? Date.now()
}

function clearTick() {
  if (timeoutId !== null) {
    clearTimeout(timeoutId)
    timeoutId = null
  }
}

function scheduleTick() {
  clearTick()

  if (
    state.status !== 'running' ||
    listeners.size === 0 ||
    (typeof document !== 'undefined' && document.visibilityState === 'hidden')
  ) {
    return
  }

  timeoutId = setTimeout(handleTick, nextStopwatchTickDelay(state.elapsedMs))
}

function handleTick() {
  timeoutId = null
  dispatch({ type: 'sync', now: now() })
}

function dispatch(action: StopwatchAction) {
  const next = stopwatchReducer(state, action)
  const changed = next !== state

  if (changed) {
    if (
      isNativeApp &&
      (state.status !== next.status || state.laps !== next.laps)
    ) {
      writeStoredStopwatch(next)
    }
    state = next
  }

  scheduleTick()

  if (changed) {
    listeners.forEach((listener) => listener())
  }
}

function resync() {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden'
  ) {
    clearTick()
    return
  }

  dispatch({ type: 'sync', now: now() })
}

function addEventListeners() {
  if (listening || typeof window === 'undefined') {
    return
  }

  listening = true
  document.addEventListener('visibilitychange', resync)
  window.addEventListener('focus', resync)
  window.addEventListener('pageshow', resync)
}

function removeEventListeners() {
  if (!listening || typeof window === 'undefined') {
    return
  }

  listening = false
  document.removeEventListener('visibilitychange', resync)
  window.removeEventListener('focus', resync)
  window.removeEventListener('pageshow', resync)
}

function subscribe(listener: () => void): () => void {
  const isFirst = listeners.size === 0
  listeners.add(listener)

  if (isFirst) {
    if (isNativeApp && !hydrated) {
      state = readStoredStopwatch(now()) ?? state
    }
    hydrated = true
    addEventListeners()
    dispatch({ type: 'sync', now: now() })
  }

  return () => {
    listeners.delete(listener)

    if (listeners.size === 0) {
      clearTick()
      removeEventListeners()
    }
  }
}

function getSnapshot(): StopwatchState {
  return state
}

function getServerSnapshot(): StopwatchState {
  return initialState
}

export type StopwatchActions = {
  start: () => void
  pause: () => void
  reset: () => void
  lap: () => void
}

const actions: StopwatchActions = {
  start: () => dispatch({ type: 'start', now: now() }),
  pause: () => dispatch({ type: 'pause', now: now() }),
  reset: () => dispatch({ type: 'reset' }),
  lap: () => dispatch({ type: 'lap', now: now() }),
}

export function useStopwatch(): {
  state: StopwatchState
  actions: StopwatchActions
} {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  return { state: snapshot, actions }
}

export function __resetStopwatchStore() {
  clearTick()
  removeEventListeners()
  listeners = new Set()
  state = initialState
  hydrated = false
}
