import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function BackIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="m14.5 6.5-5.5 5.5 5.5 5.5M9 12h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function EarthIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M3.9 12h16.2M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5s-1.2 6.1-3.4 8.5m0-17c-2.2 2.4-3.4 5.4-3.4 8.5s1.2 6.1 3.4 8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="4.5" y="5" width="15" height="3" rx="1.5" fill="currentColor" />
      <rect
        x="4.5"
        y="10.5"
        width="15"
        height="3"
        rx="1.5"
        fill="currentColor"
        opacity="0.9"
      />
      <rect
        x="4.5"
        y="16"
        width="15"
        height="3"
        rx="1.5"
        fill="currentColor"
        opacity="0.78"
      />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function PaletteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 3.5a8.5 8.5 0 1 0 0 17h1.35a1.65 1.65 0 0 0 1.08-2.9 1.65 1.65 0 0 1 1.08-2.9H17a3.5 3.5 0 0 0 3.5-3.5A7.7 7.7 0 0 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.9" cy="10" r="1.15" fill="currentColor" />
      <circle cx="10.5" cy="6.9" r="1.15" fill="currentColor" opacity="0.78" />
      <circle cx="14.6" cy="7.2" r="1.15" fill="currentColor" opacity="0.58" />
    </svg>
  )
}

export function WorldClockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M3.9 12h16.2M12 3.5c2.2 2.4 3.4 5.4 3.4 8.5s-1.2 6.1-3.4 8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M12 12l3.2-2.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  )
}

export function UtcConverterIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect
        x="4"
        y="5"
        width="7.5"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <rect
        x="12.5"
        y="5"
        width="7.5"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M8.1 12h7.8M12.7 9.2l3 2.8-3 2.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function TimerIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="13" r="7.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M9 3h6M12 5.5V8m5.3-.8 1.4-1.4M12 13l2.6-2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13" r="1.1" fill="currentColor" />
    </svg>
  )
}

export function StopwatchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="13" r="7.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M9 3h6M12 5.5V8m5.4-.6 1.3-1.3M12 13V9.5m0 3.5 2.8 1.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13" r="1.1" fill="currentColor" />
    </svg>
  )
}
