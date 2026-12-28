import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk } from 'next/font/google'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'

import { TabBar } from '@/components/layout/TabBar'
import { APPEARANCE_BOOTSTRAP_SCRIPT } from '@/components/theme/model/appearance'
import {
  COLOR_THEME_BOOTSTRAP_SCRIPT,
  DEFAULT_COLOR_THEME,
} from '@/components/theme/model/colorTheme'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { TimerNotification, TimerRuntime } from '@/features/timer'
import { isLocale, locales, type Locale } from '@/lib'
import { appNames } from '@/lib/appName'
import { isNativeApp } from '@/lib/native'
import { ServiceWorkerRegistration } from '@/lib/pwa'
import { createLocalizedAlternates } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site'
import { APP_STORE_ID } from '@/lib/storeLinks'
import { WebVitals } from '@/lib/web-vitals'

import '@/components/theme/theme.css'
import '../globals.css'

// Its digits are all one width, so a ticking clock doesn't shift.
const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-hanken',
})

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

const OG_LOCALE_MAP: Record<Locale, string> = {
  ja: 'ja_JP',
  en: 'en_US',
  es: 'es_ES',
  pt: 'pt_BR',
  fr: 'fr_FR',
  de: 'de_DE',
  hi: 'hi_IN',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'metadata' })
  const siteUrl = getSiteUrl()
  const keywords = t('keywords')
    .split(',')
    .map((keyword) => keyword.trim())
    .filter(Boolean)
  const ogLocale = OG_LOCALE_MAP[locale]
  const alternateLocale = locales
    .filter((entry) => entry !== locale)
    .map((entry) => OG_LOCALE_MAP[entry])
  const googleSiteVerification =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  const bingSiteVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
  const verification = {
    ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
    ...(bingSiteVerification
      ? {
          other: {
            'msvalidate.01': bingSiteVerification,
          },
        }
      : {}),
  }
  return {
    metadataBase: new URL(siteUrl),
    applicationName: appNames[locale],
    title: {
      default: t('title'),
      template: `%s | ${appNames[locale]}`,
    },
    description: t('description'),
    keywords,
    alternates: createLocalizedAlternates(siteUrl, locale),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `/${locale}`,
      siteName: appNames[locale],
      locale: ogLocale,
      alternateLocale,
      type: 'website',
      images: [
        {
          url: `${siteUrl}/${locale}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: t('ogImageAlt'),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [`${siteUrl}/${locale}/opengraph-image`],
    },
    verification,
    ...(APP_STORE_ID ? { itunes: { appId: APP_STORE_ID } } : {}),
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f5f4' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1315' },
  ],
  ...(isNativeApp ? { viewportFit: 'cover' } : {}),
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <html
      lang={locale}
      className={hanken.variable}
      data-color-theme={DEFAULT_COLOR_THEME}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `${COLOR_THEME_BOOTSTRAP_SCRIPT};${APPEARANCE_BOOTSTRAP_SCRIPT}`,
          }}
        />
      </head>
      <body className={hanken.className}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <TimerRuntime />
            {isNativeApp ? (
              <TimerNotification />
            ) : (
              <>
                <WebVitals />
                <ServiceWorkerRegistration />
              </>
            )}
            {children}
            <TabBar />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
