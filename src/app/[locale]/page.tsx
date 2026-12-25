import { getTranslations } from 'next-intl/server'

import { HomeUtilityMenu } from '@/components/layout/HomeUtilityMenu'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Clock } from '@/features/clock'
import { serializeJsonLd } from '@/lib'
import { getSiteUrl } from '@/lib/site'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'metadata' })
  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/${locale}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t('appName'),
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
      <main className="min-h-screen-safe relative flex bg-background">
        <h1 className="sr-only">{t('title')}</h1>
        <p className="sr-only">{t('description')}</p>

        <header className="absolute left-4 top-4 z-20 flex h-11 items-center sm:left-6 sm:top-6">
          <p className="text-sm text-foreground-muted">{t('appName')}</p>
        </header>

        <HomeUtilityMenu />

        <section className="relative z-10 flex w-full flex-col items-center justify-center px-6 py-24">
          <ErrorBoundary>
            <Clock />
          </ErrorBoundary>
        </section>
      </main>
    </>
  )
}
