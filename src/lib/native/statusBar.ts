'use client'

import { isNativeApp } from './isNativeApp'

export async function setStatusBarAppearance(
  appearance: 'light' | 'dark'
): Promise<void> {
  if (!isNativeApp) return

  try {
    const { SystemBars, SystemBarsStyle } = await import('@capacitor/core')
    await SystemBars.setStyle({
      style:
        appearance === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    })
  } catch (error) {
    console.error('Status bar update failed', error)
  }
}
