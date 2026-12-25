'use client'

import { useCallback, useEffect, useRef } from 'react'

import { isNativeApp } from '@/lib/native'

import { requestTimerCompletionAlarm } from '../model/timerAlarmCoordinator'
import { cyclePhaseAt } from '../model/timerCycle'
import { useTimerList, type TimerEntry } from '../model/timerList'
import { useTimer } from '../model/useTimer'
import { prepareTimerAlarm, useTimerAlarm } from '../model/useTimerAlarm'

const ALARM_RETRY_WINDOW_MS = 30_000
// Past this the notification has already rung in the background.
const NATIVE_LATE_ALARM_MS = 3000

type PendingAlarm = {
  completionKey: string
  expiresAt: number
}

function EntryRuntime({ entry }: { entry: TimerEntry }) {
  const { id, cycle } = entry
  const { state } = useTimer(id)
  const { availability, enabled } = useTimerAlarm()
  const previousStatus = useRef(state.status)
  const lastDeadline = useRef<number | null>(null)
  const pendingAlarm = useRef<PendingAlarm | null>(null)
  const previousPhase = useRef<{ endsAt: number; index: number } | null>(null)

  const requestAlarm = useCallback(
    async (completionKey: string) => {
      const result = await requestTimerCompletionAlarm(completionKey, id)
      pendingAlarm.current =
        result === 'unavailable'
          ? {
              completionKey,
              expiresAt: Date.now() + ALARM_RETRY_WINDOW_MS,
            }
          : null
    },
    [id]
  )

  useEffect(() => {
    if (state.status === 'running' && state.endsAt !== null) {
      lastDeadline.current = state.endsAt
    }

    if (
      enabled &&
      state.status === 'completed' &&
      previousStatus.current !== 'completed' &&
      lastDeadline.current !== null &&
      !(isNativeApp && Date.now() - lastDeadline.current > NATIVE_LATE_ALARM_MS)
    ) {
      void requestAlarm(`v1:${Math.trunc(lastDeadline.current)}`)
    }

    if (state.status === 'idle') {
      lastDeadline.current = null
      pendingAlarm.current = null
    }

    previousStatus.current = state.status
  }, [enabled, requestAlarm, state.endsAt, state.status])

  // Rings when focus turns to rest and back.
  useEffect(() => {
    if (!cycle || state.status !== 'running' || state.endsAt === null) {
      previousPhase.current = null
      return
    }

    const { endsAt } = state
    const phase = cyclePhaseAt(cycle, state.durationMs - state.remainingMs)
    const previous = previousPhase.current
    previousPhase.current = { endsAt, index: phase.index }

    if (
      !enabled ||
      previous?.endsAt !== endsAt ||
      previous.index >= phase.index
    ) {
      return
    }

    const sincePhaseStart = phase.durationMs - phase.remainingMs
    if (isNativeApp && sincePhaseStart > NATIVE_LATE_ALARM_MS) return

    void requestAlarm(`v1:${endsAt}:${phase.index}`)
  }, [cycle, enabled, requestAlarm, state])

  useEffect(() => {
    if (!enabled) {
      pendingAlarm.current = null
      return
    }

    const prepareAndRetry = () => {
      if (availability === 'ready' && !pendingAlarm.current) {
        return
      }

      void prepareTimerAlarm().then((ready) => {
        const pending = pendingAlarm.current
        if (!ready || !pending) {
          return
        }

        if (pending.expiresAt < Date.now()) {
          pendingAlarm.current = null
          return
        }

        void requestAlarm(pending.completionKey)
      })
    }

    document.addEventListener('pointerdown', prepareAndRetry, true)
    document.addEventListener('keydown', prepareAndRetry, true)
    return () => {
      document.removeEventListener('pointerdown', prepareAndRetry, true)
      document.removeEventListener('keydown', prepareAndRetry, true)
    }
  }, [availability, enabled, requestAlarm])

  return null
}

// Mounted in the layout so timers and alarms keep working on other pages.
export function TimerRuntime() {
  const { items } = useTimerList()
  return items.map((entry) => <EntryRuntime key={entry.id} entry={entry} />)
}
