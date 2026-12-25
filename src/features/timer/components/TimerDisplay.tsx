'use client'

import { useTranslations } from 'next-intl'

import { toTimerParts, type TimerStatus } from '../model/timerMachine'

type Props = {
  remainingMs: number
  status: TimerStatus
}

export function TimerDisplay({ remainingMs, status }: Props) {
  const t = useTranslations('timer')
  const { hours, minutes, seconds } = toTimerParts(remainingMs)
  const long = hours !== '00'

  return (
    <div className="w-full [container-type:inline-size]" data-status={status}>
      <p
        className="timer-value whitespace-nowrap font-extralight leading-none tracking-tighter text-foreground"
        data-long={long || undefined}
        role="timer"
        aria-live="off"
        aria-label={t('remainingLabel', { hours, minutes, seconds })}
      >
        {long
          ? `${Number(hours)}:${minutes}:${seconds}`
          : `${Number(minutes)}:${seconds}`}
      </p>
    </div>
  )
}
