'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

import { PlusIcon } from '@/components/ui/AppIcons'
import type { Locale } from '@/lib'
import { useClockSettings } from '@/lib/settings'
import { formatClockInZone, wallTimeInZone } from '@/lib/time'
import {
  getBrowserTimeZone,
  useCities,
  useCurrentTime,
} from '@/lib/time/client'

import {
  DAY_MINUTES,
  instantAt,
  minutesFromRatio,
  startOfDay,
  STEP_MINUTES,
} from '../model/daySelection'

import { AddCityDialog } from './AddCityDialog'
import { CityRow } from './CityRow'

type Props = {
  locale: Locale
}

export function WorldClockList({ locale }: Props) {
  const t = useTranslations('cities')
  const tPages = useTranslations('seoPages.home')
  const now = useCurrentTime()
  const cities = useCities()
  const { hour12 } = useClockSettings()
  const baseTimeZone = useMemo(() => getBrowserTimeZone(), [])
  // Minutes into today, or null to follow the clock.
  const [chosen, setChosen] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)

  const dayStart = now ? startOfDay(now, baseTimeZone) : null
  const minutes =
    chosen ?? (now ? wallTimeInZone(now, baseTimeZone).minutes : 0)
  const instant =
    dayStart && chosen !== null ? instantAt(dayStart, chosen) : now
  const instantLabel = instant
    ? formatClockInZone(instant, locale, baseTimeZone, hour12)
    : ''

  const dragTo = (event: ReactPointerEvent<HTMLElement>) => {
    const band = (event.target as HTMLElement).closest('[data-day-band]')
    if (!band) return

    if (event.type === 'pointerdown') {
      band.setPointerCapture?.(event.pointerId)
    } else if (event.buttons === 0) {
      return
    }

    const { left, width } = band.getBoundingClientRect()
    if (width > 0) setChosen(minutesFromRatio((event.clientX - left) / width))
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="-mt-2 mb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setAdding(true)}
          aria-haspopup="dialog"
          className="-ml-1 inline-flex min-h-[44px] items-center gap-2 rounded-full px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <PlusIcon className="h-5 w-5" />
          {t('add')}
        </button>
        {cities.length > 0 ? (
          <button
            type="button"
            onClick={() => setEditing((previous) => !previous)}
            aria-pressed={editing}
            className="ml-auto min-h-[44px] rounded-full px-1 text-foreground-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {editing ? t('done') : t('edit')}
          </button>
        ) : null}
      </div>

      {cities.length > 0 ? (
        // Pointer shortcut only; the slider below does the same from a keyboard.
        <ul
          onPointerDown={dragTo}
          onPointerMove={dragTo}
          className="select-none"
        >
          {cities.map((city, index) => (
            <CityRow
              key={city.slug}
              baseTimeZone={baseTimeZone}
              city={city}
              dayStartMs={dayStart?.getTime() ?? null}
              editing={editing}
              first={index === 0}
              hour12={hour12}
              instant={instant}
              last={index === cities.length - 1}
              locale={locale}
              now={now}
              position={minutes / DAY_MINUTES}
            />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-foreground-muted">{t('empty')}</p>
      )}

      <Link
        href={`/${locale}/utc-converter`}
        className="mb-4 mt-2 inline-flex min-h-[44px] items-center self-start text-sm text-foreground-muted underline-offset-4 hover:text-foreground hover:underline"
      >
        {tPages('utcConverter')}
      </Link>

      <div className="sticky bottom-16 mt-auto bg-background pb-2 pt-2 md:bottom-0 md:pb-6 short:static">
        <div className="flex min-h-[44px] items-center justify-between gap-4 text-sm">
          <p className="text-foreground-muted">
            {chosen === null ? t('chooseTime') : instantLabel}
          </p>
          {chosen !== null ? (
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="min-h-[44px] rounded-full bg-background-overlay px-4 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t('backToNow')}
            </button>
          ) : null}
        </div>
        <input
          type="range"
          min={0}
          max={DAY_MINUTES - STEP_MINUTES}
          step={STEP_MINUTES}
          value={minutes}
          disabled={!now}
          aria-label={t('chooseTime')}
          aria-valuetext={
            chosen === null ? `${t('now')} ${instantLabel}` : instantLabel
          }
          onChange={(event) => setChosen(Number(event.target.value))}
          className="time-slider block w-full cursor-ew-resize touch-pan-y rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        />
        <div
          aria-hidden="true"
          className="flex justify-between text-xs text-foreground-muted"
        >
          {[0, 6, 12, 18, 24].map((hour) => (
            <span key={hour}>{hour}</span>
          ))}
        </div>
      </div>

      <AddCityDialog
        cities={cities}
        hour12={hour12}
        locale={locale}
        now={now}
        open={adding}
        onClose={() => setAdding(false)}
      />
    </div>
  )
}
