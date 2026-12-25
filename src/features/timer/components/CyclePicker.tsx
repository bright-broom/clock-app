'use client'

import { useTranslations } from 'next-intl'

import { CYCLE_LIMITS, type TimerCycle } from '../model/timerCycle'

type Props = {
  cycle: TimerCycle
  onChange: (cycle: TimerCycle) => void
}

const MINUTE_MS = 60_000

const FIELDS = [
  { key: 'focusMs', labelKey: 'focus' },
  { key: 'restMs', labelKey: 'rest' },
  { key: 'rounds', labelKey: 'rounds' },
] as const

export function CyclePicker({ cycle, onChange }: Props) {
  const t = useTranslations('timer')

  return (
    <ul className="divide-y divide-border">
      {FIELDS.map(({ key, labelKey }) => {
        const { min, max, step } = CYCLE_LIMITS[key]
        const value = cycle[key]
        const label = t(labelKey)
        const change = (direction: -1 | 1) =>
          onChange({
            ...cycle,
            [key]: Math.min(max, Math.max(min, value + direction * step)),
          })

        return (
          <li
            key={key}
            className="flex min-h-[56px] items-center justify-between gap-2"
          >
            <span>{label}</span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                className="icon-button text-2xl font-light"
                aria-label={t('decreaseField', { field: label })}
                disabled={value <= min}
                onClick={() => change(-1)}
              >
                −
              </button>
              <span
                className="min-w-[4.5rem] text-center"
                aria-live="polite"
                data-field={key}
              >
                {key === 'rounds'
                  ? value
                  : t('presetLabel', { minutes: value / MINUTE_MS })}
              </span>
              <button
                type="button"
                className="icon-button text-2xl font-light"
                aria-label={t('increaseField', { field: label })}
                disabled={value >= max}
                onClick={() => change(1)}
              >
                +
              </button>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
