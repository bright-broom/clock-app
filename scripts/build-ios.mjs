// Builds the static pages bundled into the iOS app (out/).
// Run through: npm run build:ios
import { execFileSync } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'

const locales = ['ja', 'en', 'es', 'pt', 'fr', 'de', 'hi']

execFileSync('npx', ['next', 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_PUBLIC_APP_TARGET: 'ios',
    NEXT_PUBLIC_SITE_URL: 'https://clock-app-silk-kappa.vercel.app',
  },
})

// The app has no service worker.
rmSync(new URL('../out/sw.js', import.meta.url), { force: true })

// First page the app opens: last chosen language, then the device language.
writeFileSync(
  new URL('../out/index.html', import.meta.url),
  `<!doctype html>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, viewport-fit=cover" />
<style>html { background: #000 }</style>
<script>
  const locales = ${JSON.stringify(locales)}
  let saved = null
  try {
    saved = localStorage.getItem('clock-app:locale')
  } catch {}
  const wanted = [saved, ...navigator.languages.map((l) => l.split('-')[0])]
  const locale = wanted.find((l) => locales.includes(l)) ?? 'en'
  location.replace('/' + locale + '/')
</script>
`
)
