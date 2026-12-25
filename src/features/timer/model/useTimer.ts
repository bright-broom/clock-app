'use client'

import { useSyncExternalStore } from 'react'

import {
  createTimerState,
  DEFAULT_DURATION_MS,
  nextTickDelay,
  parsePersistedTimer,
  timerReducer,
  toPersistedTimer,
  type PersistedTimer,
  type TimerAction,
  type TimerState,
} from './timerMachine'

// Module-level stores so timers keep running across route changes.
// Background tabs throttle setTimeout, so every tick re-syncs from endsAt.

export const MAIN_TIMER_ID = 'main'
const BASE_STORAGE_KEY = 'clock-app:timer:v2'
const LEGACY_STORAGE_KEY = 'clock-app:timer:v1'
const STORAGE_VERSION = 2

type StorageRevision = {
  updatedAt: number
  sourceId: string
}

type StoredTimerEnvelope = StorageRevision & {
  version: typeof STORAGE_VERSION
  timer: PersistedTimer
}

const initialState: TimerState = createTimerState(DEFAULT_DURATION_MS)

let sourceId = ''

function getSourceId(): string {
  if (!sourceId) {
    sourceId =
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  }

  return sourceId
}

function parseStoredEnvelope(
  raw: unknown,
  now: number
): { revision: StorageRevision; state: TimerState } | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const candidate = raw as Record<string, unknown>
  if (
    candidate.version !== STORAGE_VERSION ||
    typeof candidate.updatedAt !== 'number' ||
    !Number.isSafeInteger(candidate.updatedAt) ||
    candidate.updatedAt < 0 ||
    typeof candidate.sourceId !== 'string' ||
    candidate.sourceId.length === 0 ||
    candidate.sourceId.length > 128
  ) {
    return null
  }

  const restored = parsePersistedTimer(candidate.timer, now)
  if (!restored) {
    return null
  }

  return {
    revision: {
      updatedAt: candidate.updatedAt,
      sourceId: candidate.sourceId,
    },
    state: restored,
  }
}

function parseJson(raw: string): unknown | null {
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

function shouldPersist(prev: TimerState, next: TimerState): boolean {
  // ticks don't need saving; endsAt is enough to restore
  return (
    prev.status !== next.status ||
    prev.durationMs !== next.durationMs ||
    prev.endsAt !== next.endsAt ||
    (next.status === 'paused' && prev.remainingMs !== next.remainingMs)
  )
}

export type TimerActions = {
  setDuration: (ms: number) => void
  start: () => void
  pause: () => void
  reset: () => void
  extend: (ms: number) => void
}

type TimerStore = {
  actions: TimerActions
  dispose: () => void
  getSnapshot: () => TimerState
  subscribe: (listener: () => void) => () => void
}

function storageKeyFor(id: string): string {
  return id === MAIN_TIMER_ID ? BASE_STORAGE_KEY : `${BASE_STORAGE_KEY}:${id}`
}

function createTimerStore(id: string): TimerStore {
  const storageKey = storageKeyFor(id)
  let state: TimerState = initialState
  let listeners = new Set<() => void>()
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let hydrated = false
  let listening = false
  let storageRevision: StorageRevision = { updatedAt: 0, sourceId: '' }

  function clearTick() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  function scheduleTick() {
    clearTick()

    if (state.status !== 'running' || state.endsAt === null) {
      return
    }

    const delay = nextTickDelay(state.endsAt - Date.now())
    timeoutId = setTimeout(handleTick, Math.max(0, delay))
  }

  function handleTick() {
    timeoutId = null
    dispatch({ type: 'sync', now: Date.now() })
  }

  function dispatch(action: TimerAction) {
    const next = timerReducer(state, action)
    const changed = next !== state

    if (changed) {
      const persistNeeded = shouldPersist(state, next)
      state = next

      if (persistNeeded) {
        persist()
      }
    }

    if (listeners.size > 0) {
      scheduleTick()
    }

    if (changed) {
      listeners.forEach((listener) => listener())
    }
  }

  function persist() {
    if (typeof window === 'undefined') {
      return
    }

    try {
      const localSourceId = getSourceId()
      const persisted = parseStoredEnvelope(
        parseJson(window.localStorage.getItem(storageKey) ?? ''),
        Date.now()
      )
      const updatedAt = Math.max(
        Date.now(),
        storageRevision.updatedAt + 1,
        (persisted?.revision.updatedAt ?? 0) + 1
      )
      const envelope: StoredTimerEnvelope = {
        version: STORAGE_VERSION,
        updatedAt,
        sourceId: localSourceId,
        timer: toPersistedTimer(state),
      }

      window.localStorage.setItem(storageKey, JSON.stringify(envelope))
      storageRevision = { updatedAt, sourceId: localSourceId }
    } catch {
      // storage unavailable (private mode etc.) — keep going in memory
    }
  }

  // Called after mount, not during render, to avoid hydration mismatch.
  function hydrate() {
    if (hydrated) {
      return
    }

    hydrated = true

    if (typeof window === 'undefined') {
      return
    }

    let raw: string | null = null
    let legacyRaw: string | null = null

    try {
      raw = window.localStorage.getItem(storageKey)
      legacyRaw =
        id === MAIN_TIMER_ID
          ? window.localStorage.getItem(LEGACY_STORAGE_KEY)
          : null
    } catch {
      return
    }

    if (raw) {
      const restored = parseStoredEnvelope(parseJson(raw), Date.now())
      if (restored) {
        state = restored.state
        storageRevision = restored.revision
        return
      }
    }

    if (legacyRaw) {
      const restored = parsePersistedTimer(parseJson(legacyRaw), Date.now())
      if (restored) {
        state = restored
      }
    }
  }

  function syncFromStorage(event: StorageEvent) {
    if (event.key !== storageKey || typeof window === 'undefined') {
      return
    }

    let currentValue: string | null
    try {
      // read storage directly instead of the event payload so tabs agree
      currentValue = window.localStorage.getItem(storageKey)
    } catch {
      return
    }

    const restored = currentValue
      ? parseStoredEnvelope(parseJson(currentValue), Date.now())
      : null
    if (!restored) {
      return
    }

    storageRevision = restored.revision
    state = restored.state
    scheduleTick()
    listeners.forEach((listener) => listener())
  }

  function resync() {
    if (
      typeof document !== 'undefined' &&
      document.visibilityState === 'hidden'
    ) {
      return
    }

    dispatch({ type: 'sync', now: Date.now() })
  }

  function addEventListeners() {
    if (listening || typeof window === 'undefined') {
      return
    }

    listening = true
    document.addEventListener('visibilitychange', resync)
    window.addEventListener('focus', resync)
    window.addEventListener('pageshow', resync)
    window.addEventListener('storage', syncFromStorage)
  }

  function removeEventListeners() {
    if (!listening || typeof window === 'undefined') {
      return
    }

    listening = false
    document.removeEventListener('visibilitychange', resync)
    window.removeEventListener('focus', resync)
    window.removeEventListener('pageshow', resync)
    window.removeEventListener('storage', syncFromStorage)
  }

  function subscribe(listener: () => void): () => void {
    const isFirst = listeners.size === 0
    listeners.add(listener)

    if (isFirst) {
      hydrate()
      addEventListeners()
      dispatch({ type: 'sync', now: Date.now() })
    }

    return () => {
      listeners.delete(listener)

      if (listeners.size === 0) {
        clearTick()
        removeEventListeners()
      }
    }
  }

  function getSnapshot(): TimerState {
    return state
  }

  const actions: TimerActions = {
    setDuration: (ms) => dispatch({ type: 'setDuration', ms }),
    start: () => dispatch({ type: 'start', now: Date.now() }),
    pause: () => dispatch({ type: 'pause', now: Date.now() }),
    reset: () => dispatch({ type: 'reset' }),
    extend: (ms) => dispatch({ type: 'extend', ms, now: Date.now() }),
  }

  return {
    actions,
    dispose: () => {
      clearTick()
      removeEventListeners()
      listeners = new Set()
    },
    getSnapshot,
    subscribe,
  }
}

const stores = new Map<string, TimerStore>()

function getStore(id: string): TimerStore {
  const existing = stores.get(id)
  if (existing) {
    return existing
  }

  const created = createTimerStore(id)
  stores.set(id, created)
  return created
}

function getServerSnapshot(): TimerState {
  return initialState
}

export function useTimer(id: string = MAIN_TIMER_ID): {
  state: TimerState
  actions: TimerActions
} {
  const store = getStore(id)
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot
  )

  return { state: snapshot, actions: store.actions }
}

export function getTimerActions(id: string): TimerActions {
  return getStore(id).actions
}

export function deleteTimerState(id: string) {
  stores.get(id)?.dispose()
  stores.delete(id)
  try {
    window.localStorage.removeItem(storageKeyFor(id))
  } catch {
    // storage unavailable — nothing was saved
  }
}

export function __resetTimerStore() {
  stores.forEach((store) => store.dispose())
  stores.clear()
}
