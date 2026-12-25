'use client'

import { useTranslations } from 'next-intl'

import type { TimerEntry } from '../model/timerList'

export function useTimerName({
  name,
  slot,
}: Pick<TimerEntry, 'name' | 'slot'>): string {
  const t = useTranslations('timer')
  return name.trim() || t('defaultName', { number: slot + 1 })
}
