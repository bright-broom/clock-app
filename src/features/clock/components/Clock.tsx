'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'

import { ExpandIcon } from '@/components/ui/AppIcons'
import { defaultLocale, isLocale } from '@/lib'
import { useKeepAwake } from '@/lib/native'
import { useClockSettings } from '@/lib/settings'
import {
  dayProgressInZone,
  formatClockInZone,
  formatDateInZone,
  formatDayPeriod,
  formatTimePartsInZone,
} from '@/lib/time'
import {
  getBrowserTimeZone,
  useCities,
  useCurrentTime,
} from '@/lib/time/client'

import { DayLine } from './DayLine'

const CITIES_SHOWN = 2

export function Clock() {
  const currentTime = useCurrentTime()
  useKeepAwake(true)
  const t = useTranslations()
  const rawLocale = useLocale()
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const timeZone = useMemo(() => getBrowserTimeZone(), [])
  const { hour12, showSeconds } = useClockSettings()
  const cities = useCities()
  const [timeOnly, setTimeOnly] = useState(false)

  useEffect(() => {
    if (!timeOnly) return

    const root = document.documentElement
    root.dataset.timeOnly = ''
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTimeOnly(false)
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      delete root.dataset.timeOnly
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [timeOnly])

  if (!currentTime) {
    return (
      <div
        className="flex flex-1 select-none items-center"
        role="status"
        aria-label={t('time.loading')}
      >
        <div
          className="clock-face flex font-extralight leading-[0.92] text-foreground-disabled"
          aria-hidden="true"
        >
          <span>--</span>
          <span>--</span>
        </div>
      </div>
    )
  }

  const { hours, minutes, seconds } = formatTimePartsInZone(
    currentTime,
    locale,
    timeZone,
    hour12
  )
  const date = formatDateInZone(currentTime, locale, timeZone)
  const elsewhere = cities
    .filter((city) => city.timeZone !== timeZone)
    .slice(0, CITIES_SHOWN)
  const toggleLabel = timeOnly
    ? t('clock.showEverything')
    : t('clock.showTimeOnly')

  return (
    <div className="relative flex w-full flex-1 select-none flex-col">
      <div
        data-chrome
        className="flex min-h-[44px] flex-col justify-center pr-14"
      >
        <p
          role="status"
          aria-label={`${t('date.todaysDate')} ${date}`}
          className="text-base text-foreground"
        >
          {date}
        </p>
        <p className="text-sm text-foreground-muted">
          {timeZone.replaceAll('_', ' ')}
        </p>
      </div>

      <div className="flex flex-1 items-end pb-[5svh] landscape:items-center landscape:justify-center landscape:pb-0">
        <div
          className="clock-face relative inline-flex items-baseline font-extralight leading-[0.92] tracking-tighter text-foreground"
          role="timer"
          aria-label={t('time.ariaLabel', { hours, minutes, seconds })}
        >
          <span>{hours}</span>
          <span className="clock-colon colon-blink" aria-hidden="true">
            :
          </span>
          <span>{minutes}</span>
          <span
            className="absolute bottom-[0.1em] left-full ml-3 flex flex-col text-[0.17em] font-light leading-tight tracking-normal text-foreground-muted"
            aria-hidden="true"
          >
            {hour12 ? (
              <span className="whitespace-nowrap text-[0.6em]">
                {formatDayPeriod(currentTime, locale, timeZone)}
              </span>
            ) : null}
            {showSeconds ? <span>{seconds}</span> : null}
          </span>
        </div>
      </div>

      <DayLine progress={dayProgressInZone(currentTime, timeZone)} />

      <ul
        data-chrome
        className="mt-4 flex min-h-[44px] flex-wrap items-center gap-x-6 gap-y-1 pr-12"
      >
        {elsewhere.map((city) => (
          <li key={city.slug}>
            <span className="text-foreground-muted">{city.names[locale]}</span>{' '}
            {formatClockInZone(currentTime, locale, city.timeZone, hour12)}
          </li>
        ))}
      </ul>

      {/* The whole face is the target; the icon only shows that it is one. */}
      <button
        type="button"
        onClick={() => setTimeOnly((previous) => !previous)}
        aria-label={toggleLabel}
        aria-pressed={timeOnly}
        title={toggleLabel}
        className={`flex items-end justify-end rounded-2xl text-foreground-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${
          timeOnly
            ? 'fixed inset-0 z-40 cursor-none'
            : 'absolute inset-x-0 bottom-0 top-14'
        }`}
      >
        <span data-chrome className="grid h-11 w-11 place-items-center">
          <ExpandIcon className="h-5 w-5" />
        </span>
      </button>
    </div>
  )
}
