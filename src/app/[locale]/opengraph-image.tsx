import { ImageResponse } from 'next/og'

import { locales } from '@/lib'

import { ClockGlyph } from '../ClockGlyph'

export const dynamic = 'force-static'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'
export const alt = 'Clock'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000000',
      }}
    >
      <ClockGlyph
        canvasSize={400}
        minimumStroke={2}
        minimumCenterDot={3}
        minimumMarkerSize={2}
        markerOffset={1}
      />
    </div>,
    { ...size }
  )
}
