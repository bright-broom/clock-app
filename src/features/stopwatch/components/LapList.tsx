'use client'

import { useTranslations } from 'next-intl'

import { formatElapsed, toLaps } from '../model/stopwatchMachine'

type Props = {
  splits: number[]
}

export function LapList({ splits }: Props) {
  const t = useTranslations('stopwatch')
  const laps = toLaps(splits)
  const longest = Math.max(...laps.map(({ durationMs }) => durationMs), 1)

  return (
    <ol
      aria-label={t('laps')}
      className="grid w-full grid-cols-[1.75rem_1fr_auto_auto] gap-x-3"
    >
      {laps.map(({ number, durationMs, mark }) => (
        <li
          key={number}
          className="col-span-full grid min-h-[56px] grid-cols-subgrid items-center"
        >
          <span className="text-foreground-muted">
            <span className="sr-only">{t('lapNumber', { number })}</span>
            <span aria-hidden="true">{number}</span>
          </span>
          <span aria-hidden="true" data-lap-bar>
            <span
              className={`block h-[3px] rounded-full ${mark === 'fastest' ? 'bg-now' : 'bg-foreground'}`}
              style={{ width: `${(durationMs / longest) * 100}%` }}
            />
          </span>
          <span className="text-xs text-foreground-muted">
            {mark ? t(mark) : null}
          </span>
          <span className="min-w-[4.5rem] text-right">
            {formatElapsed(durationMs)}
          </span>
        </li>
      ))}
    </ol>
  )
}
