'use client'

import { useTranslations } from 'next-intl'

import type { TimerStatus } from '../model/timerMachine'

type Props = {
  canExtend: boolean
  canStart: boolean
  onExtend: () => void
  onPause: () => void
  onReset: () => void
  onStart: () => void
  status: TimerStatus
}

export function TimerControls({
  canExtend,
  canStart,
  onExtend,
  onPause,
  onReset,
  onStart,
  status,
}: Props) {
  const t = useTranslations('timer')
  const isRunning = status === 'running'
  const primaryLabel = isRunning
    ? t('pause')
    : status === 'paused'
      ? t('resume')
      : t('start')

  return (
    <div className="grid w-full grid-cols-2 gap-2">
      <button
        type="button"
        onClick={isRunning ? onPause : onStart}
        disabled={!isRunning && !canStart}
        className={`button-primary ${isRunning && !canExtend ? 'col-span-2' : ''}`}
      >
        {primaryLabel}
      </button>
      {!isRunning ? (
        <button
          type="button"
          onClick={onReset}
          disabled={status === 'idle'}
          className="button-secondary"
        >
          {t('reset')}
        </button>
      ) : canExtend ? (
        <button type="button" onClick={onExtend} className="button-secondary">
          {t('addMinute')}
        </button>
      ) : null}
    </div>
  )
}
