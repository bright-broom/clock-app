import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { SettingsButton } from '@/components/layout/SettingsButton'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Clock } from '@/features/clock'
import { isLocale, serializeJsonLd } from '@/lib'
import { appNames } from '@/lib/appName'
import { getSiteUrl } from '@/lib/site'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'metadata' })
  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/${locale}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: appNames[locale],
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web Browser',
    url: pageUrl,
    inLanguage: locale,
    description: t('description'),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <main className="min-h-screen-safe relative isolate flex bg-background">
        <h1 className="sr-only">{t('title')}</h1>
        <p className="sr-only">{t('description')}</p>

        <div
          data-chrome
          className="absolute right-4 top-3 z-20 md:right-6 md:top-4"
        >
          <SettingsButton />
        </div>

        <section className="mx-auto flex w-full max-w-6xl flex-col px-5 pb-20 pt-3 sm:px-7 md:pb-6 md:pt-4">
          <ErrorBoundary>
            <Clock />
          </ErrorBoundary>
        </section>
      </main>
    </>
  )
}
