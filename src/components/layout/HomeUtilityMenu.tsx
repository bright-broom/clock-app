'use client'

import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher'
import {
  CloseIcon,
  MenuIcon,
  StopwatchIcon,
  TimerIcon,
  UtcConverterIcon,
  WorldClockIcon,
} from '@/components/ui/AppIcons'

import { LanguageSwitcher } from './LanguageSwitcher'

const tools = [
  { path: 'timer', labelKey: 'timer', Icon: TimerIcon },
  { path: 'stopwatch', labelKey: 'stopwatch', Icon: StopwatchIcon },
  { path: 'world-clock', labelKey: 'worldClock', Icon: WorldClockIcon },
  { path: 'utc-converter', labelKey: 'utcConverter', Icon: UtcConverterIcon },
] as const

const controlButtonClass =
  'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-background text-foreground-muted transition-colors hover:border-foreground-muted hover:text-foreground'

export function HomeUtilityMenu() {
  const [open, setOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const locale = useLocale()
  const t = useTranslations('seoPages.home')
  const tMenu = useTranslations('menu')

  useEffect(() => {
    if (!open) return

    firstLinkRef.current?.focus()

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div
      ref={containerRef}
      className="absolute right-4 top-4 z-20 flex flex-col items-end sm:right-6 sm:top-6"
    >
      <div className="flex items-center justify-end gap-2">
        <ThemeSwitcher
          onChange={() => {
            setLanguageOpen(false)
            setOpen(false)
          }}
        />
        <LanguageSwitcher
          open={languageOpen}
          onOpenChange={(nextOpen) => {
            setLanguageOpen(nextOpen)
            if (nextOpen) setOpen(false)
          }}
        />
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setLanguageOpen(false)
            setOpen((prev) => !prev)
          }}
          className={controlButtonClass}
          aria-label={open ? tMenu('close') : tMenu('open')}
          aria-expanded={open}
          aria-controls="home-utility-menu"
          title={open ? tMenu('close') : tMenu('open')}
        >
          {open ? (
            <CloseIcon className="h-4 w-4" />
          ) : (
            <MenuIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      {open ? (
        <nav
          id="home-utility-menu"
          className="mt-2 w-52 rounded-lg border border-border bg-background p-2 shadow-lg"
          aria-label={t('heading')}
        >
          <ul className="grid gap-1">
            {tools.map(({ path, labelKey, Icon }, index) => (
              <li key={path}>
                <Link
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={`/${locale}/${path}`}
                  className="flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground-muted transition-colors hover:bg-background-overlay hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  {t(labelKey)}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={`/${locale}/privacy`}
            className="mt-1 flex min-h-[44px] items-center border-t border-border px-3 pt-1 text-xs text-foreground-muted transition-colors hover:text-foreground"
            onClick={() => setOpen(false)}
          >
            {t('privacy')}
          </Link>
        </nav>
      ) : null}
    </div>
  )
}
