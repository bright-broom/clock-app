'use client'

import { useTranslations } from 'next-intl'
import { useDeferredValue, useMemo, useState } from 'react'

import { CheckIcon, PlusIcon } from '@/components/ui/AppIcons'
import { Dialog } from '@/components/ui/Dialog'
import type { Locale } from '@/lib'
import { formatClockInZone, searchCities, type CityTimeZone } from '@/lib/time'
import { addCity, MAX_CITIES, removeCity } from '@/lib/time/client'

type Props = {
  cities: CityTimeZone[]
  hour12: boolean
  locale: Locale
  now: Date | null
  onClose: () => void
  open: boolean
}

function CitySearch({
  cities,
  hour12,
  locale,
  now,
}: Omit<Props, 'onClose' | 'open'>) {
  const t = useTranslations('cities')
  const [query, setQuery] = useState('')
  const wanted = useDeferredValue(query)
  const results = useMemo(() => searchCities(wanted, locale), [locale, wanted])
  const chosen = new Set(cities.map(({ slug }) => slug))
  const full = chosen.size >= MAX_CITIES

  return (
    <>
      <div className="sticky top-0 bg-background pb-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t('search')}
          placeholder={t('search')}
          autoComplete="off"
          className="min-h-[48px] w-full appearance-none rounded-xl bg-background-overlay px-4 text-base text-foreground placeholder:text-foreground-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        />
      </div>
      {results.length > 0 ? (
        <ul className="divide-y divide-border">
          {results.map((city) => {
            const added = chosen.has(city.slug)
            return (
              <li key={city.slug}>
                <button
                  type="button"
                  aria-pressed={added}
                  disabled={!added && full}
                  onClick={() =>
                    added ? removeCity(city.slug) : addCity(city.slug)
                  }
                  className="flex min-h-[56px] w-full touch-manipulation items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
                >
                  <span className="min-w-0 flex-1 truncate">
                    {city.names[locale]}
                  </span>
                  <span className="text-foreground-muted">
                    {now
                      ? formatClockInZone(now, locale, city.timeZone, hour12)
                      : null}
                  </span>
                  {added ? (
                    <CheckIcon className="h-5 w-5 text-now" />
                  ) : (
                    <PlusIcon className="h-5 w-5 text-foreground-muted" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p role="status" className="py-6 text-foreground-muted">
          {t('noResults')}
        </p>
      )}
    </>
  )
}

export function AddCityDialog({ onClose, open, ...search }: Props) {
  const t = useTranslations('cities')
  const tSettings = useTranslations('settings')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('add')}
      closeLabel={tSettings('close')}
    >
      <CitySearch {...search} />
    </Dialog>
  )
}
