'use client'

import { useTranslations } from 'next-intl'

import type { Locale } from '@/lib'
import { formatDateInZone, formatTimeInZone } from '@/lib/time'
import { useCurrentTime } from '@/lib/time/client'

type Props = {
  locale: Locale
  timeZone: string
}

export function CityTimeCard({ locale, timeZone }: Props) {
  const t = useTranslations('time')
  const now = useCurrentTime()
  const time = now ? formatTimeInZone(now, locale, timeZone) : '--:--:--'
  const date = now
    ? formatDateInZone(now, locale, timeZone, 'long')
    : t('loading')

  return (
    <div className="py-6 [container-type:inline-size]">
      <p
        className="text-[min(24cqi,9rem)] font-extralight leading-none tracking-tighter text-foreground"
        role="timer"
        aria-label={now ? `${t('currentTime')} ${time}` : t('loading')}
        aria-live="off"
      >
        {time}
      </p>
      <p className="mt-4 text-foreground">{date}</p>
      <p className="mt-1 text-sm text-foreground-muted">{timeZone}</p>
    </div>
  )
}
