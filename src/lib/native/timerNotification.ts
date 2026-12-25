'use client'

import { useSyncExternalStore } from 'react'

import { isNativeApp } from './isNativeApp'

// Each timer owns a block of ids: one per bell in a focus/rest timer.
const IDS_PER_TIMER = 64
const SOUND_FILE = 'timer.wav'

export type TimerNotification = {
  at: number
  body: string
  sound: boolean
  title: string
}

function notificationId(slot: number, index: number): number {
  return slot * IDS_PER_TIMER + index + 1
}

function allNotifications(slot: number): { id: number }[] {
  return Array.from({ length: IDS_PER_TIMER }, (_, index) => ({
    id: notificationId(slot, index),
  }))
}

let denied = false
const listeners = new Set<() => void>()
let queue: Promise<void> = Promise.resolve()

function setDenied(next: boolean) {
  if (denied === next) return
  denied = next
  listeners.forEach((listener) => listener())
}

// One call at a time: a cancel must never overtake the schedule before it.
function enqueue(task: () => Promise<void>): Promise<void> {
  queue = queue.then(task).catch((error: unknown) => {
    console.error('Timer notification failed', error)
  })
  return queue
}

export function scheduleTimerNotification(
  notification: TimerNotification | TimerNotification[],
  slot = 0
): Promise<void> {
  return enqueue(async () => {
    const { LocalNotifications } =
      await import('@capacitor/local-notifications')

    await LocalNotifications.cancel({ notifications: allNotifications(slot) })

    const { display } = await LocalNotifications.requestPermissions()
    setDenied(display === 'denied')

    const upcoming = [notification]
      .flat()
      .slice(0, IDS_PER_TIMER)
      .filter(({ at }) => at > Date.now())
    if (display !== 'granted' || upcoming.length === 0) return

    await LocalNotifications.schedule({
      notifications: upcoming.map(({ at, body, sound, title }, index) => ({
        id: notificationId(slot, index),
        title,
        body,
        schedule: { at: new Date(at) },
        interruptionLevel: 'timeSensitive',
        ...(sound ? { sound: SOUND_FILE } : {}),
      })),
    })
  })
}

export function cancelTimerNotification(slot = 0): Promise<void> {
  return enqueue(async () => {
    const { LocalNotifications } =
      await import('@capacitor/local-notifications')

    await LocalNotifications.cancel({ notifications: allNotifications(slot) })
    await LocalNotifications.removeAllDeliveredNotifications()
  })
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTimerNotificationDenied(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isNativeApp && denied,
    () => false
  )
}
