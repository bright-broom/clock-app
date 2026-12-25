'use client'

import { useMemo, useSyncExternalStore } from 'react'

import { resolveCity } from './cityCatalog'
import type { CityTimeZone } from './timeZones'

export const CITIES_STORAGE_KEY = 'clock-app:cities:v1'
export const MAX_CITIES = 20

const defaultIds: readonly string[] = ['tokyo', 'london', 'new-york', 'sydney']

let ids = defaultIds
let hydrated = false
let listeners = new Set<() => void>()

export function parseCityIds(raw: string | null): readonly string[] {
  if (!raw) return defaultIds

  try {
    const candidate = JSON.parse(raw) as unknown
    if (!Array.isArray(candidate)) return defaultIds

    const known = candidate.filter(
      (id): id is string => typeof id === 'string' && resolveCity(id) !== null
    )
    return [...new Set(known)].slice(0, MAX_CITIES)
  } catch {
    return defaultIds
  }
}

function publish(next: readonly string[]) {
  ids = next
  listeners.forEach((listener) => listener())
}

function save(next: readonly string[]) {
  publish(next)
  try {
    window.localStorage.setItem(CITIES_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable — keep the list in memory
  }
}

function syncFromStorage(event: StorageEvent) {
  if (event.key === CITIES_STORAGE_KEY) publish(parseCityIds(event.newValue))
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', syncFromStorage)
  listeners.add(listener)

  if (!hydrated) {
    hydrated = true
    try {
      publish(parseCityIds(window.localStorage.getItem(CITIES_STORAGE_KEY)))
    } catch {
      // storage unavailable — keep the defaults
    }
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('storage', syncFromStorage)
    }
  }
}

export function addCity(id: string) {
  if (ids.includes(id) || ids.length >= MAX_CITIES || !resolveCity(id)) return
  save([...ids, id])
}

export function removeCity(id: string) {
  save(ids.filter((entry) => entry !== id))
}

export function moveCity(id: string, step: -1 | 1) {
  const from = ids.indexOf(id)
  const to = from + step
  if (from < 0 || to < 0 || to >= ids.length) return

  const next = [...ids]
  next.splice(from, 1)
  next.splice(to, 0, id)
  save(next)
}

export function useCities(): CityTimeZone[] {
  const current = useSyncExternalStore(
    subscribe,
    () => ids,
    () => defaultIds
  )

  return useMemo(
    () => current.flatMap((id) => resolveCity(id) ?? []),
    [current]
  )
}

export function __resetCityStore() {
  ids = defaultIds
  hydrated = false
  listeners = new Set()
}
