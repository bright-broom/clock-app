'use client'

import { useTranslations } from 'next-intl'

import { PaletteIcon } from '@/components/ui/AppIcons'

import { nextColorTheme } from './model/colorTheme'
import { useColorTheme } from './ThemeProvider'

type Props = {
  onChange?: () => void
}

export function ThemeSwitcher({ onChange }: Props) {
  const t = useTranslations('colorThemeSwitcher')
  const { colorTheme, setColorTheme } = useColorTheme()
  const nextTheme = nextColorTheme(colorTheme)
  const currentLabel = t(`themes.${colorTheme}`)
  const nextLabel = t(`themes.${nextTheme}`)
  const accessibleLabel = t('change', {
    current: currentLabel,
    next: nextLabel,
  })

  return (
    <button
      type="button"
      onClick={() => {
        setColorTheme(nextTheme)
        onChange?.()
      }}
      className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center rounded-lg border border-border bg-background text-foreground-muted transition-colors hover:border-foreground-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      aria-label={accessibleLabel}
      title={accessibleLabel}
      data-color-theme-control={colorTheme}
    >
      <PaletteIcon className="h-4 w-4" />
    </button>
  )
}
