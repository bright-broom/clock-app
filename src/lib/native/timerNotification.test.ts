import { beforeEach, describe, expect, it, vi } from 'vitest'

const plugin = vi.hoisted(() => ({
  calls: [] as string[],
  display: 'granted',
  scheduled: [] as { id: number; sound?: string; schedule: { at: Date } }[],
}))

vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    cancel: () => {
      plugin.calls.push('cancel')
      return Promise.resolve()
    },
    removeAllDeliveredNotifications: () => Promise.resolve(),
    requestPermissions: async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      return { display: plugin.display }
    },
    schedule: ({ notifications }: { notifications: never[] }) => {
      plugin.calls.push('schedule')
      plugin.scheduled.push(...notifications)
      return Promise.resolve()
    },
  },
}))

import {
  cancelTimerNotification,
  scheduleTimerNotification,
} from './timerNotification'

function request(sound = true, at = Date.now() + 60_000) {
  return { at, body: 'done', sound, title: 'Timer' }
}

describe('timer notification', () => {
  beforeEach(() => {
    plugin.calls = []
    plugin.scheduled = []
    plugin.display = 'granted'
  })

  it('schedules at the deadline with the alarm sound', async () => {
    const notification = request()
    await scheduleTimerNotification(notification)

    expect(plugin.scheduled).toHaveLength(1)
    expect(plugin.scheduled[0]?.schedule.at.getTime()).toBe(notification.at)
    expect(plugin.scheduled[0]?.sound).toBe('timer.wav')
  })

  it('gives every timer its own ids', async () => {
    await scheduleTimerNotification([request(), request()], 0)
    await scheduleTimerNotification(request(), 1)
    const ids = plugin.scheduled.map(({ id }) => id)
    expect(new Set(ids).size).toBe(3)
  })

  it('stays silent when the sound is off', async () => {
    await scheduleTimerNotification(request(false))
    expect(plugin.scheduled[0]).not.toHaveProperty('sound')
  })

  it('leaves nothing scheduled when paused right after starting', async () => {
    void scheduleTimerNotification(request())
    await cancelTimerNotification()
    expect(plugin.calls).toEqual(['cancel', 'schedule', 'cancel'])
  })

  it('does not schedule without permission or for a past deadline', async () => {
    plugin.display = 'denied'
    await scheduleTimerNotification(request())
    plugin.display = 'granted'
    await scheduleTimerNotification(request(true, Date.now() - 1))
    expect(plugin.scheduled).toHaveLength(0)
  })
})
