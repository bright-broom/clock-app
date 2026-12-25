// Generates the PWA / store icons and the iOS icon and splash from one SVG.
// Run: node scripts/generate-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

import sharp from 'sharp'

const outDir = new URL('../public/icons/', import.meta.url)
mkdirSync(outDir, { recursive: true })

// glyphScale: share of the canvas the clock face takes up.
// Maskable icons keep the glyph inside the 80% safe zone.
function svg({ rounded, glyphScale }) {
  const size = 512
  const dial = size * glyphScale
  const c = size / 2
  const ring = dial * 0.12
  const r = dial / 2 - ring / 2
  const hand = dial * 0.11
  const radius = rounded ? size * 0.22 : 0

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#000"/>
  <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#fff" stroke-width="${ring}"/>
  <line x1="${c}" y1="${c}" x2="${c + dial * 0.1}" y2="${c - dial * 0.28}" stroke="#fff" stroke-width="${hand}" stroke-linecap="round"/>
  <line x1="${c}" y1="${c}" x2="${c + dial * 0.22}" y2="${c + dial * 0.05}" stroke="#fff" stroke-width="${hand}" stroke-linecap="round"/>
  <circle cx="${c}" cy="${c}" r="${dial * 0.08}" fill="#fff"/>
</svg>`
}

const targets = [
  { file: 'icon-192.png', size: 192, rounded: true, glyphScale: 0.72 },
  { file: 'icon-512.png', size: 512, rounded: true, glyphScale: 0.72 },
  { file: 'maskable-512.png', size: 512, rounded: false, glyphScale: 0.6 },
]

for (const { file, size, ...options } of targets) {
  const png = await sharp(Buffer.from(svg(options)))
    .resize(size, size)
    .png()
    .toBuffer()
  writeFileSync(new URL(file, outDir), png)
  console.log(`wrote public/icons/${file}`)
}

const iosAssets = new URL('../ios/App/App/Assets.xcassets/', import.meta.url)
const iosTargets = [
  {
    file: 'AppIcon.appiconset/AppIcon-512@2x.png',
    size: 1024,
    glyphScale: 0.66,
  },
  ...['', '-1', '-2'].map((suffix) => ({
    file: `Splash.imageset/splash-2732x2732${suffix}.png`,
    size: 2732,
    glyphScale: 0.08,
  })),
]

for (const { file, size, glyphScale } of iosTargets) {
  // The App Store rejects icons with an alpha channel.
  const png = await sharp(Buffer.from(svg({ rounded: false, glyphScale })), {
    density: (72 * size) / 512,
  })
    .resize(size, size)
    .flatten({ background: '#000' })
    .removeAlpha()
    .png()
    .toBuffer()
  writeFileSync(new URL(file, iosAssets), png)
  console.log(`wrote ios ${file}`)
}
