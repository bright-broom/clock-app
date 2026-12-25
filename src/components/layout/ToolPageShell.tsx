import Link from 'next/link'
import type { ReactNode } from 'react'

import { BackIcon } from '@/components/ui/AppIcons'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

import { SettingsButton } from './SettingsButton'

type Props = {
  // Only for pages below a tab.
  back?: { href: string; label: string }
  children: ReactNode
  description?: string
  heading: string
  layout?: 'split' | 'focused'
}

export function ToolPageShell({
  back,
  children,
  description,
  heading,
  layout = 'split',
}: Props) {
  const isFocused = layout === 'focused'

  return (
    <main className="min-h-screen-safe relative isolate overflow-x-clip bg-background">
      <div className="absolute right-4 top-3 z-20 md:right-6 md:top-4">
        <SettingsButton />
      </div>

      <div
        className={`min-h-screen-safe mx-auto flex w-full flex-col px-5 pb-24 pt-3 sm:px-7 md:pb-10 md:pt-24 short:pb-4 short:pt-20 ${
          isFocused
            ? 'max-w-5xl'
            : 'max-w-6xl xl:grid xl:grid-cols-[1fr_2fr] xl:content-start xl:gap-x-16'
        }`}
        data-layout={isFocused ? 'focused-shell' : 'split-shell'}
      >
        <header
          className={`mb-4 md:mb-8 ${isFocused ? 'short:sr-only' : 'short:mb-2'}`}
          data-layout-region={isFocused ? 'navigation' : 'supporting'}
        >
          {back ? (
            <Link
              href={back.href}
              className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-sm text-foreground-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <BackIcon className="h-5 w-5" />
              {back.label}
            </Link>
          ) : null}
          <div className="flex min-h-[44px] items-center pr-14">
            <h1
              id="tool-page-heading"
              className="text-lg font-semibold leading-tight text-foreground md:text-3xl"
            >
              {heading}
            </h1>
          </div>
          {description ? (
            <p className="max-w-xl text-sm leading-relaxed text-foreground-muted md:mt-2 md:text-base">
              {description}
            </p>
          ) : null}
        </header>

        <section
          aria-labelledby="tool-page-heading"
          className="flex min-w-0 flex-1 flex-col"
          data-layout-region="primary"
        >
          <ErrorBoundary>{children}</ErrorBoundary>
        </section>
      </div>
    </main>
  )
}
