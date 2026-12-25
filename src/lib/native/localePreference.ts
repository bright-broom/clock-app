'use client'

import { isNativeApp } from './isNativeApp'

// Read by the launch page that scripts/build-ios.mjs writes.
// The web version uses the next-intl cookie instead.
export const LOCALE_STORAGE_KEY = 'clock-app:locale'

export function saveLocalePreference(locale: string) {
  if (!isNativeApp) return

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // storage unavailable — the next launch follows the device language
  }
}
