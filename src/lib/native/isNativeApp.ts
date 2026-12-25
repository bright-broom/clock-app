// Set at build time by scripts/build-ios.mjs, so the web bundle drops the
// native branches entirely.
export const isNativeApp = process.env.NEXT_PUBLIC_APP_TARGET === 'ios'
