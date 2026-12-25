'use client'

import { useTranslations } from 'next-intl'

import type { StopwatchStatus } from '../model/stopwatchMachine'

type Props = {
  canLap: boolean
  onLap: () => void
  onPause: () => void
  onReset: () => void
  onStart: () => void
  status: StopwatchStatus
}

export function StopwatchControls({
  canLap,
  onLap,
  onPause,
  onReset,
  onStart,
  status,
}: Props) {
  const t = useTranslations('stopwatch')
  const isRunning = status === 'running'

  return (
    <div className="grid w-full grid-cols-2 gap-2">
      {isRunning ? (
        <button
          type="button"
          onClick={onLap}
          disabled={!canLap}
          className="button-secondary"
        >
          {t('lap')}
        </button>
      ) : (
        <button
          type="button"
          onClick={onReset}
          disabled={status === 'idle'}
          className="button-secondary"
        >
          {t('reset')}
        </button>
      )}
      <button
        type="button"
        onClick={isRunning ? onPause : onStart}
        className="button-primary"
      >
        {isRunning
          ? t('pause')
          : status === 'paused'
            ? t('resume')
            : t('start')}
      </button>
    </div>
  )
}
