'use client'

import { useSyncExternalStore } from 'react'

import { isNativeApp } from './isNativeApp'

const TIMER_NOTIFICATION_ID = 1
const SOUND_FILE = 'timer.wav'

export type TimerNotification = {
  at: number
  body: string
  sound: boolean
  title: string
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
  notification: TimerNotification
): Promise<void> {
  return enqueue(async () => {
    const { LocalNotifications } =
      await import('@capacitor/local-notifications')

    await LocalNotifications.cancel({
      notifications: [{ id: TIMER_NOTIFICATION_ID }],
    })

    const { display } = await LocalNotifications.requestPermissions()
    setDenied(display === 'denied')
    if (display !== 'granted' || notification.at <= Date.now()) return

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TIMER_NOTIFICATION_ID,
          title: notification.title,
          body: notification.body,
          schedule: { at: new Date(notification.at) },
          interruptionLevel: 'timeSensitive',
          ...(notification.sound ? { sound: SOUND_FILE } : {}),
        },
      ],
    })
  })
}

export function cancelTimerNotification(): Promise<void> {
  return enqueue(async () => {
    const { LocalNotifications } =
      await import('@capacitor/local-notifications')

    await LocalNotifications.cancel({
      notifications: [{ id: TIMER_NOTIFICATION_ID }],
    })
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
