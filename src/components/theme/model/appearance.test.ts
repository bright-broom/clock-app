import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  APPEARANCE_BOOTSTRAP_SCRIPT,
  APPEARANCE_STORAGE_KEY,
  resolveAppearance,
} from './appearance'

function boot(saved: string | null, systemLight: boolean): boolean {
  window.localStorage.clear()
  if (saved) window.localStorage.setItem(APPEARANCE_STORAGE_KEY, saved)
  vi.stubGlobal('matchMedia', () => ({ matches: systemLight }))
  Function(APPEARANCE_BOOTSTRAP_SCRIPT)()
  return document.documentElement.classList.contains('light')
}

describe('appearance', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    window.localStorage.clear()
    document.documentElement.classList.remove('light')
  })

  it('follows the system for anything unknown', () => {
    expect(resolveAppearance('dark')).toBe('dark')
    expect(resolveAppearance('sepia')).toBe('system')
    expect(resolveAppearance(null)).toBe('system')
  })

  it.each([
    [null, true, true],
    [null, false, false],
    ['light', false, true],
    ['dark', true, false],
    ['sepia', true, true],
  ])('paints saved=%s systemLight=%s as light=%s', (saved, system, light) => {
    expect(boot(saved, system)).toBe(light)
  })
})
