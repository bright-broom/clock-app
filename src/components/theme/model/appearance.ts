import { toScriptLiteral } from './scriptLiteral'

export const APPEARANCES = ['system', 'light', 'dark'] as const

export type Appearance = (typeof APPEARANCES)[number]

export const APPEARANCE_STORAGE_KEY = 'clock-app:appearance'

export function resolveAppearance(value: unknown): Appearance {
  return APPEARANCES.find((appearance) => appearance === value) ?? 'system'
}

// Runs before first paint so a light page never flashes dark.
export const APPEARANCE_BOOTSTRAP_SCRIPT = `(function(){var a=null;try{a=localStorage.getItem(${toScriptLiteral(APPEARANCE_STORAGE_KEY)})}catch(e){}var l=a==='light'||(a!=='dark'&&matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('light',l)})()`
