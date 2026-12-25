'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'

import {
  ClockIcon,
  StopwatchIcon,
  TimerIcon,
  WorldClockIcon,
} from '@/components/ui/AppIcons'

const tabs = [
  { path: '', Icon: ClockIcon, pages: [undefined] },
  { path: '/timer', Icon: TimerIcon, pages: ['timer'] },
  { path: '/stopwatch', Icon: StopwatchIcon, pages: ['stopwatch'] },
  {
    path: '/world-clock',
    Icon: WorldClockIcon,
    pages: ['world-clock', 'time-in', 'utc-converter'],
  },
] as const

export function TabBar() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations('navigation')
  const tPages = useTranslations('seoPages.home')
  const page = pathname.split('/').filter(Boolean)[1]
  const labels = [
    t('clock'),
    tPages('timer'),
    tPages('stopwatch'),
    tPages('worldClock'),
  ]

  return (
    <nav
      data-chrome
      aria-label={t('label')}
      className="tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:bottom-auto md:left-1/2 md:right-auto md:top-[calc(env(safe-area-inset-top)+0.75rem)] md:-translate-x-1/2 md:rounded-full md:border-0 md:p-1"
    >
      <ul className="mx-auto flex max-w-lg md:max-w-none md:gap-2">
        {tabs.map(({ path, Icon, pages }, index) => {
          const active = (pages as readonly (string | undefined)[]).includes(
            page
          )

          return (
            <li key={path} className="min-w-0 flex-1 md:flex-none">
              <Link
                href={`/${locale}${path}`}
                aria-current={active ? 'page' : undefined}
                className="flex h-16 touch-manipulation flex-col items-center justify-center gap-1 text-foreground-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring aria-[current=page]:font-semibold aria-[current=page]:text-foreground md:h-11 md:flex-row md:gap-2 md:rounded-full md:px-4 md:aria-[current=page]:bg-background-overlay"
              >
                <Icon className="h-6 w-6 shrink-0 md:h-5 md:w-5" />
                <span className="tab-label max-w-full truncate px-1 text-[0.6875rem] leading-tight md:text-sm">
                  {labels[index]}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
