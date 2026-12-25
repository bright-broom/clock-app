'use client'

import { useSyncExternalStore } from 'react'

import { cancelTimerNotification, isNativeApp } from '@/lib/native'

import {
  cycleDuration,
  DEFAULT_CYCLE,
  parseCycle,
  type TimerCycle,
} from './timerCycle'
import { DEFAULT_DURATION_MS } from './timerMachine'
import { deleteTimerState, getTimerActions, MAIN_TIMER_ID } from './useTimer'

export type TimerEntry = {
  id: string
  // Block of notification ids on iOS. Reused after a timer is deleted.
  slot: number
  name: string
  cycle: TimerCycle | null
}

type TimerListState = {
  items: TimerEntry[]
  selectedId: string
}

export const MAX_TIMERS = 8
export const MAX_NAME_LENGTH = 24
export const TIMER_LIST_STORAGE_KEY = 'clock-app:timers:v1'

const mainTimer: TimerEntry = {
  id: MAIN_TIMER_ID,
  slot: 0,
  name: '',
  cycle: null,
}
const initialList: TimerListState = {
  items: [mainTimer],
  selectedId: MAIN_TIMER_ID,
}

let list = initialList
let hydrated = false
let listeners = new Set<() => void>()

function parseEntry(raw: unknown): TimerEntry | null {
  if (typeof raw !== 'object' || raw === null) return null

  const { id, slot, name, cycle } = raw as Record<string, unknown>
  if (
    typeof id !== 'string' ||
    !/^[a-z0-9-]{1,64}$/.test(id) ||
    typeof slot !== 'number' ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= MAX_TIMERS ||
    typeof name !== 'string'
  ) {
    return null
  }

  return {
    id,
    slot,
    name: name.slice(0, MAX_NAME_LENGTH),
    cycle: parseCycle(cycle),
  }
}

export function parseTimerList(raw: string | null): TimerListState {
  if (!raw) return initialList

  try {
    const candidate = JSON.parse(raw) as {
      items?: unknown
      selectedId?: unknown
    } | null
    if (!Array.isArray(candidate?.items)) return initialList

    const items: TimerEntry[] = []
    for (const value of candidate.items as unknown[]) {
      const entry = parseEntry(value)
      const clashes = items.some(
        ({ id, slot }) => id === entry?.id || slot === entry?.slot
      )
      if (entry && !clashes) items.push(entry)
    }
    if (!items.some(({ id }) => id === MAIN_TIMER_ID)) return initialList

    return {
      items,
      selectedId:
        items.find(({ id }) => id === candidate.selectedId)?.id ??
        MAIN_TIMER_ID,
    }
  } catch {
    return initialList
  }
}

function publish(next: TimerListState) {
  list = next
  listeners.forEach((listener) => listener())
}

function save(next: TimerListState) {
  publish(next)
  try {
    window.localStorage.setItem(TIMER_LIST_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable — keep the list in memory
  }
}

function syncFromStorage(event: StorageEvent) {
  if (event.key === TIMER_LIST_STORAGE_KEY) {
    // Each tab keeps looking at its own timer.
    const next = parseTimerList(event.newValue)
    publish({
      ...next,
      selectedId: next.items.some(({ id }) => id === list.selectedId)
        ? list.selectedId
        : next.selectedId,
    })
  }
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', syncFromStorage)
  listeners.add(listener)

  if (!hydrated) {
    hydrated = true
    try {
      publish(
        parseTimerList(window.localStorage.getItem(TIMER_LIST_STORAGE_KEY))
      )
    } catch {
      // storage unavailable — start with one timer
    }
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('storage', syncFromStorage)
    }
  }
}

function updateEntry(id: string, patch: Partial<TimerEntry>) {
  save({
    ...list,
    items: list.items.map((entry) =>
      entry.id === id ? { ...entry, ...patch } : entry
    ),
  })
}

export const timerListActions = {
  add() {
    if (list.items.length >= MAX_TIMERS) return

    const used = new Set(list.items.map(({ slot }) => slot))
    let slot = 1
    while (used.has(slot)) slot += 1

    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    save({
      items: [...list.items, { id, slot, name: '', cycle: null }],
      selectedId: id,
    })
  },
  remove(id: string) {
    const entry = list.items.find((item) => item.id === id)
    if (!entry || id === MAIN_TIMER_ID) return

    const items = list.items.filter((item) => item.id !== id)
    save({
      items,
      selectedId: list.selectedId === id ? MAIN_TIMER_ID : list.selectedId,
    })
    deleteTimerState(id)
    if (isNativeApp) void cancelTimerNotification(entry.slot)
  },
  rename(id: string, name: string) {
    updateEntry(id, { name: name.slice(0, MAX_NAME_LENGTH) })
  },
  select(id: string) {
    if (list.items.some((entry) => entry.id === id)) {
      save({ ...list, selectedId: id })
    }
  },
  setCycle(id: string, cycle: TimerCycle | null) {
    updateEntry(id, { cycle })
    getTimerActions(id).setDuration(
      cycle ? cycleDuration(cycle) : DEFAULT_DURATION_MS
    )
  },
  startCycleMode(id: string) {
    timerListActions.setCycle(id, DEFAULT_CYCLE)
  },
}

export function useTimerList(): TimerListState {
  return useSyncExternalStore(
    subscribe,
    () => list,
    () => initialList
  )
}

export function __resetTimerList() {
  list = initialList
  hydrated = false
  listeners = new Set()
}
