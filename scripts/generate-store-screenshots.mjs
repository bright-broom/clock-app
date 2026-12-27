// Makes the store screenshots in every language from the running app.
// Run: npm run build:verify && npm run start, then in another terminal
//      node scripts/generate-store-screenshots.mjs [http://localhost:3000]
// Set CHROMIUM_PATH to use a browser other than Playwright's own.
import { mkdirSync } from 'node:fs'

import { chromium } from '@playwright/test'

const baseUrl = process.argv[2] ?? 'http://localhost:3000'
const MINUTE = 60_000

// time zone | UTC offset in January | captions: clock, timer, world, stopwatch, focus | timer names
const languages = {
  ja: [
    'Asia/Tokyo',
    9,
    [
      '離れていても、\nひと目で読める',
      '残り時間は、\n水位で分かる',
      '線を動かして、\n会議の時間を探す',
      'ラップを、\n線で比べる',
      '集中と休憩を、\n自動でくり返す',
    ],
    ['パスタ', '紅茶', '洗濯'],
  ],
  en: [
    'America/New_York',
    -5,
    [
      'Read it from\nacross the room',
      'Watch the time\nsink away',
      'Slide the line,\nfind a time to meet',
      'Compare laps\nas lines',
      'Focus and rest,\non repeat',
    ],
    ['Pasta', 'Tea', 'Laundry'],
  ],
  es: [
    'Europe/Madrid',
    1,
    [
      'Se lee desde\nel otro lado',
      'El tiempo baja\ncomo un nivel',
      'Desliza y encuentra\nla hora de reunirte',
      'Compara vueltas\ncon líneas',
      'Enfoque, descanso\ny otra vez',
    ],
    ['Pasta', 'Té', 'Lavadora'],
  ],
  pt: [
    'America/Sao_Paulo',
    -3,
    [
      'Dá para ler\nde longe',
      'O tempo desce\ncomo um nível',
      'Deslize e encontre\na hora da reunião',
      'Compare voltas\nem linhas',
      'Foco e descanso,\nem sequência',
    ],
    ['Massa', 'Chá', 'Roupa'],
  ],
  fr: [
    'Europe/Paris',
    1,
    [
      'L’heure se lit\nde loin',
      'Le temps descend\ncomme un niveau',
      'Glissez et trouvez\nl’heure idéale',
      'Comparez les tours\nen lignes',
      'Travail et pause,\nen alternance',
    ],
    ['Pâtes', 'Thé', 'Lessive'],
  ],
  de: [
    'Europe/Berlin',
    1,
    [
      'Auch von Weitem\ngut lesbar',
      'Die Zeit sinkt\nwie ein Pegel',
      'Schieben und den\nTermin finden',
      'Runden als\nLinien vergleichen',
      'Fokus und Pause\nim Wechsel',
    ],
    ['Nudeln', 'Tee', 'Wäsche'],
  ],
  hi: [
    'Asia/Kolkata',
    5.5,
    [
      'दूर से भी\nसाफ़ दिखे',
      'बचा समय\nस्तर से समझें',
      'रेखा खिसकाएँ,\nमीटिंग का समय चुनें',
      'लैप की तुलना\nरेखाओं से करें',
      'फ़ोकस और विराम,\nबारी-बारी से',
    ],
    ['पास्ता', 'चाय', 'कपड़े'],
  ],
}

// App Store: 6.9-inch iPhone and 13-inch iPad. Microsoft Store: desktop.
// timerLeft and focusLeft are minutes, chosen so the level never crosses text.
const devices = {
  iphone: {
    width: 440,
    height: 956,
    scale: 3,
    caption: 210,
    card: 372,
    text: 40,
    timerLeft: 6.7,
    focusLeft: 13.4,
  },
  ipad: {
    width: 1032,
    height: 1376,
    scale: 2,
    caption: 250,
    card: 860,
    text: 56,
    timerLeft: 3.2,
    focusLeft: 6.2,
  },
  windows: {
    width: 1280,
    height: 720,
    scale: 1.5,
    timerLeft: 1.35,
    focusLeft: 2.3,
  },
}

const timer = (durationMs, endsAt) =>
  JSON.stringify({
    version: 2,
    updatedAt: 1,
    sourceId: 'screenshot',
    timer: { status: 'running', durationMs, endsAt },
  })

function savedState(now, names, device) {
  const [main, ...others] = names
  return {
    'clock-app:timers:v1': JSON.stringify({
      items: [
        { id: 'main', slot: 0, name: main, cycle: null },
        ...others.map((name, index) => ({
          id: `t${index}`,
          slot: index + 1,
          name,
          cycle: null,
        })),
      ],
      selectedId: 'main',
    }),
    'clock-app:timer:v2': timer(12 * MINUTE, now + device.timerLeft * MINUTE),
    'clock-app:timer:v2:t0': timer(4 * MINUTE, now + 2.15 * MINUTE),
    'clock-app:timer:v2:t1': timer(50 * MINUTE, now + 34.9 * MINUTE),
  }
}

function focusState(now, names, device) {
  const cycle = { focusMs: 25 * MINUTE, restMs: 5 * MINUTE, rounds: 4 }
  return {
    'clock-app:timers:v1': JSON.stringify({
      items: [{ id: 'main', slot: 0, name: '', cycle }],
      selectedId: 'main',
    }),
    'clock-app:timer:v2': timer(
      115 * MINUTE,
      // 60 minutes follow the second focus round.
      now + (60 + device.focusLeft) * MINUTE
    ),
  }
}

const scenes = [
  { path: '', scheme: 'dark' },
  { path: '/timer', scheme: 'light', state: savedState },
  {
    path: '/world-clock',
    scheme: 'light',
    act: (page) =>
      page.getByRole('slider').evaluate((slider) => {
        const setValue = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value'
        ).set
        setValue.call(slider, '840')
        slider.dispatchEvent(new Event('input', { bubbles: true }))
      }),
  },
  {
    path: '/stopwatch',
    scheme: 'dark',
    act: async (page) => {
      await page.locator('.button-primary').click()
      for (const seconds of [63, 58, 71, 62]) {
        await page.clock.runFor(seconds * 1000 + 400)
        await page.locator('.button-secondary').click()
      }
      await page.clock.runFor(17_300)
      await page.evaluate(() => document.activeElement?.blur())
    },
  },
  { path: '/timer', scheme: 'dark', state: focusState },
]

function frame(image, caption, scheme, locale, device) {
  const dark = scheme === 'dark'
  return `<!doctype html><html lang="${locale}"><style>
    * { box-sizing: border-box; margin: 0 }
    body { width: ${device.width}px; height: ${device.height}px; overflow: hidden;
      background: ${dark ? '#1e2a2e' : '#cfdad8'}; color: ${dark ? '#eef1f0' : '#15191b'};
      font-family: 'Hiragino Sans', 'Noto Sans CJK JP', 'Noto Sans Devanagari', system-ui, sans-serif }
    p { height: ${device.caption}px; padding: 0 28px; display: flex; align-items: center;
      justify-content: center; text-align: center; white-space: pre-line;
      font-size: ${device.text}px; font-weight: 600; line-height: 1.3 }
    img { display: block; width: ${device.card}px; margin: 0 auto; border-radius: 32px }
  </style><p>${caption}</p><img src="data:image/png;base64,${image.toString('base64')}"></html>`
}

const executablePath = process.env.CHROMIUM_PATH
const browser = await chromium.launch(executablePath ? { executablePath } : {})

for (const [locale, [timezoneId, offset, captions, names]] of Object.entries(
  languages
)) {
  // 10:09 on a January morning, wherever the reader is.
  const now = Date.UTC(2027, 0, 15, 10, 9, 24) - offset * 60 * MINUTE

  for (const [name, device] of Object.entries(devices)) {
    const directory = `store-screenshots/${name}/${locale}`
    mkdirSync(directory, { recursive: true })

    for (const [index, scene] of scenes.entries()) {
      const viewport = { width: device.width, height: device.height }
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: device.scale,
        colorScheme: scene.scheme,
        timezoneId,
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      })
      const page = await context.newPage()
      await page.clock.install({ time: now })
      await page.clock.pauseAt(now + 1000)
      await page.addInitScript(
        (entries) => {
          for (const [key, value] of entries) localStorage.setItem(key, value)
        },
        Object.entries(scene.state?.(now, names, device) ?? {})
      )
      await page.goto(`${baseUrl}/${locale}${scene.path}`)
      await page.getByRole('timer').first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      await scene.act?.(page)
      await page.clock.runFor(100)

      const path = `${directory}/${index + 1}.png`
      if (device.caption) {
        const image = await page.screenshot()
        const canvas = await context.newPage()
        await canvas.setContent(
          frame(image, captions[index], scene.scheme, locale, device)
        )
        await canvas.screenshot({ path })
      } else {
        await page.screenshot({ path })
      }
      await context.close()
    }
    console.log(`wrote ${directory}`)
  }
}

await browser.close()
