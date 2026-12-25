import { ImageResponse } from 'next/og'

import { ClockGlyph } from './ClockGlyph'

export const dynamic = 'force-static'
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '30%',
        background: '#000000',
      }}
    >
      <ClockGlyph
        canvasSize={size.width}
        minimumStroke={2}
        minimumCenterDot={3}
        minimumMarkerSize={2}
        markerOffset={1}
      />
    </div>,
    { ...size }
  )
}
