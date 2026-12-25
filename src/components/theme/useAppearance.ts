'use client'

import { useSyncExternalStore } from 'react'

import { setStatusBarAppearance } from '@/lib/native'

import {
  APPEARANCE_STORAGE_KEY,
  resolveAppearance,
  type Appearance,
} from './model/appearance'

const CHANGE_EVENT = 'clock-app:appearance-change'

let fallback: Appearance = 'system'

function read(): Appearance {
  try {
    return resolveAppearance(
      window.localStorage.getItem(APPEARANCE_STORAGE_KEY)
    )
  } catch {
    return fallback
  }
}

function prefersLight(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  )
}

export function applyAppearance() {
  const appearance = read()
  const light =
    appearance === 'light' || (appearance === 'system' && prefersLight())
  document.documentElement.classList.toggle('light', light)
  void setStatusBarAppearance(light ? 'light' : 'dark')
}

export function subscribeToAppearance(onChange: () => void): () => void {
  const handleChange = () => {
    applyAppearance()
    onChange()
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === APPEARANCE_STORAGE_KEY) handleChange()
  }
  const media =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: light)')
      : null

  window.addEventListener('storage', handleStorage)
  window.addEventListener(CHANGE_EVENT, onChange)
  media?.addEventListener('change', handleChange)

  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener(CHANGE_EVENT, onChange)
    media?.removeEventListener('change', handleChange)
  }
}

export function setAppearance(appearance: Appearance) {
  fallback = appearance
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, appearance)
  } catch {
    // storage unavailable — keep the choice for this visit
  }
  applyAppearance()
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(subscribeToAppearance, read, () => 'system')
}
