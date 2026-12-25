'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

import {
  cancelTimerNotification,
  scheduleTimerNotification,
} from '@/lib/native'

import { useTimer } from '../model/useTimer'
import { useTimerAlarm } from '../model/useTimerAlarm'

// iOS app only. Web pages can't ring once the phone is locked, so the app
// hands the deadline to the system.
export function TimerNotification() {
  const t = useTranslations('timer')
  const { state } = useTimer()
  const { enabled } = useTimerAlarm()

  useEffect(() => {
    if (state.status === 'running' && state.endsAt !== null) {
      void scheduleTimerNotification({
        at: state.endsAt,
        title: t('label'),
        body: t('status.completed'),
        sound: enabled,
      })
    } else if (state.status !== 'completed') {
      void cancelTimerNotification()
    }
  }, [enabled, state.endsAt, state.status, t])

  return null
}
