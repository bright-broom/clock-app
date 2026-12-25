'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

import {
  cancelTimerNotification,
  scheduleTimerNotification,
} from '@/lib/native'

import { cycleBells } from '../model/timerCycle'
import { useTimerList, type TimerEntry } from '../model/timerList'
import { useTimer } from '../model/useTimer'
import { useTimerAlarm } from '../model/useTimerAlarm'

function EntryNotification({ entry }: { entry: TimerEntry }) {
  const t = useTranslations('timer')
  const { state } = useTimer(entry.id)
  const { enabled } = useTimerAlarm()
  const title = entry.name.trim() || t('label')
  const { cycle, slot } = entry

  useEffect(() => {
    if (state.status === 'running' && state.endsAt !== null) {
      const bells = cycle ? cycleBells(cycle, state.endsAt) : []
      void scheduleTimerNotification(
        [
          ...bells.map(({ at, next }) => ({
            at,
            title,
            body: t(next),
            sound: enabled,
          })),
          {
            at: state.endsAt,
            title,
            body: t('status.completed'),
            sound: enabled,
          },
        ],
        slot
      )
    } else if (state.status !== 'completed') {
      void cancelTimerNotification(slot)
    }
  }, [cycle, enabled, slot, state.endsAt, state.status, t, title])

  return null
}

// iOS app only. Web pages can't ring once the phone is locked, so the app
// hands the deadlines to the system.
export function TimerNotification() {
  const { items } = useTimerList()
  return items.map((entry) => (
    <EntryNotification key={entry.id} entry={entry} />
  ))
}
