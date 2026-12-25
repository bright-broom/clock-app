import type { MetadataRoute } from 'next'

import { appNames } from '@/lib/appName'

export default function manifest(): MetadataRoute.Manifest {
  return {
    // Fixed id so the installed app (and the Store package) keeps its identity
    // even if the deploy domain changes.
    id: '/',
    name: appNames.en,
    short_name: 'Clock',
    description:
      'Clock, timer, stopwatch, world clock and UTC converter in one simple app.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0f1315',
    theme_color: '#0f1315',
    lang: 'ja',
    dir: 'ltr',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    categories: ['utilities', 'productivity'],
  }
}
