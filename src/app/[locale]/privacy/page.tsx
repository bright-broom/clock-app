import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { ToolPageShell } from '@/components/layout/ToolPageShell'
import { isLocale } from '@/lib'
import { createLocalizedAlternates } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'

const ISSUES_URL = 'https://github.com/bright-broom/clock-app/issues'

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'seoPages.privacy' })

  return {
    title: t('title'),
    description: t('description'),
    alternates: createLocalizedAlternates(getSiteUrl(), locale, '/privacy'),
  }
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'seoPages.privacy' })

  return (
    <ToolPageShell
      backHref={`/${locale}`}
      backLabel={t('backToHome')}
      heading={t('heading')}
      description={t('description')}
    >
      <div className="max-w-2xl space-y-4 text-sm leading-relaxed text-foreground sm:text-base">
        <p>{t('noAccount')}</p>
        <p>{t('local')}</p>
        <p>{t('nativeApp')}</p>
        <p>{t('vitals')}</p>
        <p>{t('hosting')}</p>
        <p>
          {t('contact')}{' '}
          <a
            href={ISSUES_URL}
            className="underline underline-offset-4 hover:text-foreground-muted"
            rel="noopener noreferrer"
            target="_blank"
          >
            {ISSUES_URL}
          </a>
        </p>
        <p className="text-foreground-muted">{t('updated')}</p>
      </div>
    </ToolPageShell>
  )
}
