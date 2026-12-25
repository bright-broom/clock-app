import Link from 'next/link'
import type { ReactNode } from 'react'

import { BackIcon } from '@/components/ui/AppIcons'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

import { HomeUtilityMenu } from './HomeUtilityMenu'

type Props = {
  backHref: string
  backLabel: string
  children: ReactNode
  description?: string
  heading: string
  layout?: 'split' | 'focused'
}

export function ToolPageShell({
  backHref,
  backLabel,
  children,
  description,
  heading,
  layout = 'split',
}: Props) {
  const isFocused = layout === 'focused'

  return (
    <main className="min-h-screen-safe relative overflow-x-clip bg-background">
      <HomeUtilityMenu />

      <section className="min-h-screen-safe mx-auto flex w-full max-w-7xl items-start px-4 pb-6 pt-20 sm:px-6 lg:items-center lg:py-24">
        <div
          className={`${isFocused ? 'mx-auto max-w-5xl' : 'xl:grid xl:grid-cols-[1fr_2fr]'} w-full overflow-hidden rounded-2xl border border-border`}
          data-layout={isFocused ? 'focused-shell' : 'split-shell'}
        >
          <header
            className={
              isFocused
                ? 'flex items-center gap-4 border-b border-border px-4 py-2 sm:gap-6 sm:px-6'
                : 'border-b border-border p-4 sm:p-6 xl:border-b-0 xl:border-r xl:p-8'
            }
            data-layout-region={isFocused ? 'navigation' : 'supporting'}
          >
            <nav
              className={`${isFocused ? 'shrink-0' : 'mb-6'} text-sm text-foreground-muted`}
            >
              <Link
                href={backHref}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border px-4 transition-colors hover:border-foreground-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-[359px]:w-11 max-[359px]:px-0"
              >
                <BackIcon className="hidden h-4 w-4 max-[359px]:block" />
                <span className="max-[359px]:sr-only">{backLabel}</span>
              </Link>
            </nav>

            <h1
              id="tool-page-heading"
              className={`${isFocused ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'} min-w-0 font-semibold leading-tight text-foreground`}
            >
              {heading}
            </h1>

            {description ? (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground-muted sm:text-base">
                {description}
              </p>
            ) : null}
          </header>

          <section
            aria-labelledby="tool-page-heading"
            className="min-w-0 p-4 sm:p-6 xl:p-8"
            data-layout-region="primary"
          >
            <ErrorBoundary>{children}</ErrorBoundary>
          </section>
        </div>
      </section>
    </main>
  )
}
