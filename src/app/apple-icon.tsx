import { ImageResponse } from 'next/og'

import { ClockGlyph } from './ClockGlyph'

export const dynamic = 'force-static'
export const size = {
  width: 180,
  height: 180,
}
export const contentType = 'image/png'

export default function AppleIcon() {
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
        minimumStroke={8}
        minimumCenterDot={14}
        minimumMarkerSize={8}
        markerOffset={3}
      />
    </div>,
    { ...size }
  )
}
