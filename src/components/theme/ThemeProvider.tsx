'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'

import {
  getColorThemeSnapshot,
  getServerColorThemeSnapshot,
  setDocumentColorTheme,
  subscribeToColorTheme,
} from './adapters/colorThemeDom'
import type { ColorTheme } from './model/colorTheme'
import { applyAppearance, subscribeToAppearance } from './useAppearance'

type ColorThemeContextValue = {
  colorTheme: ColorTheme
  setColorTheme: (theme: ColorTheme) => void
}

const ColorThemeContext = createContext<ColorThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const colorTheme = useSyncExternalStore(
    subscribeToColorTheme,
    getColorThemeSnapshot,
    getServerColorThemeSnapshot
  )

  // Follow the system while the page is open, even with settings closed.
  useEffect(() => {
    applyAppearance()
    return subscribeToAppearance(() => undefined)
  }, [])

  const setColorTheme = useCallback((theme: ColorTheme) => {
    setDocumentColorTheme(theme)
  }, [])

  const value = useMemo(
    () => ({ colorTheme, setColorTheme }),
    [colorTheme, setColorTheme]
  )

  return (
    <ColorThemeContext.Provider value={value}>
      {children}
    </ColorThemeContext.Provider>
  )
}

export function useColorTheme(): ColorThemeContextValue {
  const value = useContext(ColorThemeContext)
  if (!value) {
    throw new Error('useColorTheme must be used within ThemeProvider')
  }

  return value
}
