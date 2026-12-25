'use client'

import { useTranslations } from 'next-intl'

import {
  formatElapsed,
  toStopwatchParts,
  type StopwatchStatus,
} from '../model/stopwatchMachine'

type Props = {
  elapsedMs: number
  status: StopwatchStatus
}

export function StopwatchDisplay({ elapsedMs, status }: Props) {
  const t = useTranslations('stopwatch')
  const { hours, minutes, seconds, tenths } = toStopwatchParts(elapsedMs)
  const text = formatElapsed(elapsedMs)
  const lineClass =
    status === 'running'
      ? 'border-status-running'
      : status === 'paused'
        ? 'border-foreground-muted border-dashed'
        : 'border-border'

  return (
    <div className="w-full [container-type:inline-size]" data-status={status}>
      <p
        className="timer-value whitespace-nowrap font-extralight leading-none tracking-tighter text-foreground"
        data-long={hours !== '00' || undefined}
        role="timer"
        aria-live="off"
        aria-label={t('elapsedLabel', { hours, minutes, seconds, tenths })}
      >
        <span>{text.slice(0, -2)}</span>
        <span className="text-[0.46em] text-foreground-muted">
          {text.slice(-2)}
        </span>
      </p>
      <div className={`mt-4 border-t-[3px] ${lineClass}`} data-stopwatch-line />
    </div>
  )
}
