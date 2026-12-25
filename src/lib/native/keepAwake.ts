'use client'

import { useEffect } from 'react'

import { isNativeApp } from './isNativeApp'

async function setKeepAwake(active: boolean): Promise<void> {
  try {
    const { KeepAwake } = await import('@capacitor-community/keep-awake')
    await (active ? KeepAwake.keepAwake() : KeepAwake.allowSleep())
  } catch (error) {
    console.error('Keep awake failed', error)
  }
}

export function useKeepAwake(active: boolean) {
  useEffect(() => {
    if (!isNativeApp || !active) return

    void setKeepAwake(true)
    return () => void setKeepAwake(false)
  }, [active])
}
