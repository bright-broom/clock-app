'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useMemo } from 'react'

import { defaultLocale, isLocale } from '@/lib'
import { useKeepAwake } from '@/lib/native'
import { formatDateInZone, formatTimePartsInZone } from '@/lib/time'
import { getBrowserTimeZone, useCurrentTime } from '@/lib/time/client'

export function Clock() {
  const currentTime = useCurrentTime()
  useKeepAwake(true)
  const t = useTranslations()
  const rawLocale = useLocale()
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const timeZone = useMemo(() => getBrowserTimeZone(), [])

  if (!currentTime) {
    return (
      <div
        className="select-none text-center"
        role="status"
        aria-label={t('time.loading')}
      >
        <div
          className="text-[clamp(4rem,16vw,10rem)] font-extralight text-foreground-disabled"
          aria-hidden="true"
        >
          --:--:--
        </div>
      </div>
    )
  }

  const { hours, minutes, seconds } = formatTimePartsInZone(
    currentTime,
    locale,
    timeZone
  )
  const date = formatDateInZone(currentTime, locale, timeZone)

  return (
    <div
      className="select-none text-center"
      role="timer"
      aria-label={t('time.ariaLabel', { hours, minutes, seconds })}
    >
      <p className="mb-6 text-xs text-foreground-muted sm:mb-10">
        {timeZone.replaceAll('_', ' ')}
      </p>

      <div className="relative inline-flex items-baseline text-[clamp(4rem,16vw,10rem)] font-extralight leading-none tracking-tight text-foreground">
        <span className="tabular-nums">{hours}</span>
        <span
          className="colon-blink mx-[0.05em] -translate-y-[0.1em]"
          aria-hidden="true"
        >
          :
        </span>
        <span className="tabular-nums">{minutes}</span>
        <span
          className="absolute left-full ml-[0.2em] text-[0.3em] tabular-nums text-foreground-muted"
          aria-hidden="true"
        >
          {seconds}
        </span>
      </div>

      <p
        role="status"
        aria-label={`${t('date.todaysDate')} ${date}`}
        className="mt-8 text-[clamp(0.875rem,1.6vw,1.125rem)] text-foreground-muted sm:mt-10"
      >
        {date}
      </p>
    </div>
  )
}
