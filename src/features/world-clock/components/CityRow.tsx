'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'

import { ChevronIcon, CloseIcon } from '@/components/ui/AppIcons'
import type { Locale } from '@/lib'
import {
  dayOffset,
  formatClockInZone,
  hasCityPage,
  zoneDifferenceMinutes,
  type CityTimeZone,
} from '@/lib/time'
import { moveCity, removeCity } from '@/lib/time/client'

import { dayBand, formatDifference } from '../model/daySelection'

type Props = {
  baseTimeZone: string
  city: CityTimeZone
  // null until the browser's clock is known.
  dayStartMs: number | null
  editing: boolean
  first: boolean
  hour12: boolean
  instant: Date | null
  last: boolean
  locale: Locale
  now: Date | null
  position: number
}

export function CityRow({
  baseTimeZone,
  city,
  dayStartMs,
  editing,
  first,
  hour12,
  instant,
  last,
  locale,
  now,
  position,
}: Props) {
  const t = useTranslations('cities')
  const tTime = useTranslations('time')
  const name = city.names[locale]
  const time = instant
    ? formatClockInZone(instant, locale, city.timeZone, hour12)
    : '--:--'
  const difference = instant
    ? formatDifference(
        zoneDifferenceMinutes(instant, city.timeZone, baseTimeZone)
      )
    : null
  const days =
    instant && now ? dayOffset(instant, city.timeZone, now, baseTimeZone) : 0
  const band = useMemo(
    () =>
      dayStartMs === null
        ? undefined
        : dayBand(new Date(dayStartMs), city.timeZone),
    [city.timeZone, dayStartMs]
  )
  const details = [
    difference ? t('difference', { difference }) : t('sameTime'),
    days < 0 ? t('yesterday') : days > 0 ? t('tomorrow') : null,
  ].filter(Boolean)

  return (
    <li className="py-3">
      <div className="flex min-h-[44px] items-center justify-between gap-3">
        <div className="min-w-0">
          {hasCityPage(city.slug) ? (
            <Link
              href={`/${locale}/time-in/${city.slug}`}
              className="block truncate rounded text-lg leading-snug underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {name}
            </Link>
          ) : (
            <p className="truncate text-lg leading-snug">{name}</p>
          )}
          <p className="text-sm text-foreground-muted">
            {instant ? details.join(' · ') : '\u00a0'}
          </p>
        </div>
        {editing ? (
          <div className="flex shrink-0">
            <button
              type="button"
              className="icon-button"
              disabled={first}
              aria-label={t('moveUp', { city: name })}
              onClick={() => moveCity(city.slug, -1)}
            >
              <ChevronIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="icon-button"
              disabled={last}
              aria-label={t('moveDown', { city: name })}
              onClick={() => moveCity(city.slug, 1)}
            >
              <ChevronIcon className="h-5 w-5 rotate-180" />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={t('remove', { city: name })}
              onClick={() => removeCity(city.slug)}
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <span
            className="shrink-0 whitespace-nowrap text-4xl font-light tracking-tight"
            role="timer"
            aria-label={
              instant ? `${tTime('currentTime')} ${time}` : tTime('loading')
            }
            aria-live="off"
          >
            {time}
          </span>
        )}
      </div>
      <div
        aria-hidden="true"
        data-day-band
        className="relative mt-2 h-8 cursor-ew-resize touch-pan-y rounded-md bg-background-overlay"
        style={{ backgroundImage: band }}
      >
        {instant ? (
          <span
            className="absolute -bottom-1.5 -top-1.5 w-[3px] -translate-x-1/2 rounded-full bg-now"
            style={{ left: `${position * 100}%` }}
          />
        ) : null}
      </div>
    </li>
  )
}
