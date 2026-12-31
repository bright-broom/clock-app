'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'

import {
  APPEARANCES,
  type Appearance,
} from '@/components/theme/model/appearance'
import {
  COLOR_THEMES,
  type ColorTheme,
} from '@/components/theme/model/colorTheme'
import { useColorTheme } from '@/components/theme/ThemeProvider'
import { setAppearance, useAppearance } from '@/components/theme/useAppearance'
import { SettingsIcon } from '@/components/ui/AppIcons'
import { Dialog } from '@/components/ui/Dialog'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { defaultLocale, isLocale, locales } from '@/lib'
import { isNativeApp, saveLocalePreference } from '@/lib/native'
import { updateClockSettings, useClockSettings } from '@/lib/settings'
import { APP_STORE_URL, MICROSOFT_STORE_URL } from '@/lib/storeLinks'

type StoreLinkProps = { href: string | undefined; children: string }

function StoreLink({ href, children }: StoreLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="ml-6 inline-flex min-h-[44px] items-center text-sm text-foreground-muted underline-offset-4 hover:text-foreground hover:underline [@media(display-mode:standalone)]:hidden"
    >
      {children}
    </a>
  )
}

function SettingsForm({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations('settings')
  const tColor = useTranslations('colorThemeSwitcher')
  const tLanguage = useTranslations('languageSwitcher')
  const tPages = useTranslations('seoPages.home')
  const rawLocale = useLocale()
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const router = useRouter()
  const pathname = usePathname()
  const appearance = useAppearance()
  const { colorTheme, setColorTheme } = useColorTheme()
  const { hour12, showSeconds } = useClockSettings()

  const selectLocale = (nextLocale: string) => {
    const localePattern = new RegExp(`^/${locale}(?=/|$)`)
    onNavigate()
    saveLocalePreference(nextLocale)
    router.push(pathname.replace(localePattern, `/${nextLocale}`))
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm text-foreground-muted">{t('appearance')}</p>
        <SegmentedControl<Appearance>
          label={t('appearance')}
          value={appearance}
          onChange={setAppearance}
          options={APPEARANCES.map((value) => ({ value, label: t(value) }))}
        />
      </div>

      <div>
        <p className="mb-2 text-sm text-foreground-muted">{t('timeFormat')}</p>
        <SegmentedControl
          label={t('timeFormat')}
          value={hour12 ? 'hour12' : 'hour24'}
          onChange={(value) =>
            updateClockSettings({ hour12: value === 'hour12' })
          }
          options={[
            { value: 'hour24', label: t('hour24') },
            { value: 'hour12', label: t('hour12') },
          ]}
        />
      </div>

      <div>
        <p className="mb-2 text-sm text-foreground-muted">{tColor('label')}</p>
        <SegmentedControl<ColorTheme>
          label={tColor('label')}
          value={colorTheme}
          onChange={setColorTheme}
          options={COLOR_THEMES.map((value) => ({
            value,
            label: tColor(`themes.${value}`),
          }))}
        />
      </div>

      <div className="divide-y divide-border border-y border-border">
        <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4">
          {t('showSeconds')}
          <input
            type="checkbox"
            role="switch"
            checked={showSeconds}
            onChange={(event) =>
              updateClockSettings({ showSeconds: event.target.checked })
            }
            className="switch"
          />
        </label>
        <label className="flex min-h-[56px] items-center justify-between gap-4">
          {tLanguage('label')}
          <select
            value={locale}
            onChange={(event) => selectLocale(event.target.value)}
            className="min-h-[44px] rounded-lg bg-background-overlay px-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {locales.map((entry) => (
              <option key={entry} value={entry}>
                {tLanguage(`languages.${entry}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Link
        href={`/${locale}/privacy`}
        onClick={onNavigate}
        className="inline-flex min-h-[44px] items-center text-sm text-foreground-muted underline-offset-4 hover:text-foreground hover:underline"
      >
        {tPages('privacy')}
      </Link>
      {!isNativeApp && (
        <>
          <StoreLink href={APP_STORE_URL}>App Store</StoreLink>
          <StoreLink href={MICROSOFT_STORE_URL}>Microsoft Store</StoreLink>
        </>
      )}
    </div>
  )
}

export function SettingsButton() {
  const [open, setOpen] = useState(false)
  const t = useTranslations('settings')

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('title')}
        aria-haspopup="dialog"
        className="icon-button"
      >
        <SettingsIcon className="h-6 w-6" />
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('title')}
        closeLabel={t('close')}
      >
        <SettingsForm onNavigate={() => setOpen(false)} />
      </Dialog>
    </>
  )
}
