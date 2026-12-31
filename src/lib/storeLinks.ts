// Read the env directly so the iOS bundle drops the links entirely.
export const APP_STORE_ID =
  process.env.NEXT_PUBLIC_APP_TARGET === 'ios' ? undefined : '6852049976'
export const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_TARGET === 'ios'
    ? undefined
    : 'https://apps.apple.com/app/id6852049976'
export const MICROSOFT_STORE_URL =
  process.env.NEXT_PUBLIC_APP_TARGET === 'ios'
    ? undefined
    : 'https://apps.microsoft.com/detail/9PM6MF8GVG9L'
