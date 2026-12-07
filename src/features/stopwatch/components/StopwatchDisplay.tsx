'use client'

import { useTranslations } from 'next-intl'

import {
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
  const ringClass =
    status === 'running'
      ? 'border-status-running'
      : status === 'paused'
        ? 'border-foreground-muted border-dashed'
        : 'border-border'

  return (
    <div
      className={`relative mx-auto grid aspect-square w-[min(76vw,48svh,23rem,100%)] place-items-center rounded-full border-2 transition-colors [container-type:inline-size] motion-reduce:transition-none ${ringClass}`}
      data-status={status}
      data-stopwatch-dial
    >
      <div className="grid h-full w-full place-items-center">
        <p
          className="font-mono text-[clamp(1.75rem,14cqi,3.75rem)] font-extralight leading-none tracking-tight text-foreground"
          role="timer"
          aria-live="off"
          aria-label={t('elapsedLabel', {
            hours,
            minutes,
            seconds,
            tenths,
          })}
        >
          <span>{hours}</span>
          <span className="mx-[0.05em] text-foreground-muted">:</span>
          <span>{minutes}</span>
          <span className="mx-[0.05em] text-foreground-muted">:</span>
          <span>{seconds}</span>
          <span className="ml-[0.08em] text-[0.4em] text-foreground-muted">
            .{tenths}
          </span>
        </p>
      </div>
    </div>
  )
}
