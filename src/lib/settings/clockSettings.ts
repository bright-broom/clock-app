'use client'

import { useSyncExternalStore } from 'react'

export type ClockSettings = {
  hour12: boolean
  showSeconds: boolean
}

export const CLOCK_SETTINGS_STORAGE_KEY = 'clock-app:settings:v1'

const defaultSettings: ClockSettings = { hour12: false, showSeconds: true }

let settings = defaultSettings
let hydrated = false
let listeners = new Set<() => void>()

export function parseClockSettings(raw: string | null): ClockSettings {
  if (!raw) return defaultSettings

  try {
    const candidate = JSON.parse(raw) as Partial<ClockSettings> | null
    return {
      hour12: candidate?.hour12 === true,
      showSeconds: candidate?.showSeconds !== false,
    }
  } catch {
    return defaultSettings
  }
}

function publish(next: ClockSettings) {
  settings = next
  listeners.forEach((listener) => listener())
}

function syncFromStorage(event: StorageEvent) {
  if (event.key === CLOCK_SETTINGS_STORAGE_KEY) {
    publish(parseClockSettings(event.newValue))
  }
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', syncFromStorage)
  listeners.add(listener)

  if (!hydrated) {
    hydrated = true
    try {
      publish(
        parseClockSettings(
          window.localStorage.getItem(CLOCK_SETTINGS_STORAGE_KEY)
        )
      )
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

export function updateClockSettings(patch: Partial<ClockSettings>) {
  publish({ ...settings, ...patch })
  try {
    window.localStorage.setItem(
      CLOCK_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings)
    )
  } catch {
    // storage unavailable — keep the setting in memory
  }
}

export function useClockSettings(): ClockSettings {
  return useSyncExternalStore(
    subscribe,
    () => settings,
    () => defaultSettings
  )
}

export function __resetClockSettings() {
  settings = defaultSettings
  hydrated = false
  listeners = new Set()
}
