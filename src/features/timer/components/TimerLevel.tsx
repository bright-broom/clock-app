'use client'

import { useEffect } from 'react'

type Props = {
  // null hides it.
  level: number | null
}

// The remaining time as a level that sinks, readable from across a room.
export function TimerLevel({ level }: Props) {
  const visible = level !== null

  useEffect(() => {
    if (!visible) return

    const root = document.documentElement
    root.dataset.timerLevel = ''
    return () => {
      delete root.dataset.timerLevel
    }
  }, [visible])

  return visible ? (
    <div
      aria-hidden="true"
      data-timer-level
      className="timer-level fixed inset-x-0 bottom-0 -z-10 border-t-[3px] border-now bg-level"
      style={{ height: `calc(5.5rem + ${(level * 100).toFixed(2)}% * 0.8)` }}
    />
  ) : null
}
