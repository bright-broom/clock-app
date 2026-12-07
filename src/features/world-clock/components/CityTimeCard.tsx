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
    <div className="rounded-xl border border-border p-6 text-center sm:p-12">
      <p
        className="font-mono text-[clamp(2.2rem,9vw,4rem)] leading-none text-foreground"
        role="timer"
        aria-label={now ? `${t('currentTime')} ${time}` : t('loading')}
        aria-live="off"
      >
        {time}
      </p>
      <p className="mt-3 text-sm text-foreground-muted">{date}</p>
      <p className="mt-2 text-xs text-foreground-muted">{timeZone}</p>
    </div>
  )
}
