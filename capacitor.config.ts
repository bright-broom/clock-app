import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'dev.brightbroom.clock',
  appName: 'Simple Clock',
  webDir: 'out',
  ios: {
    contentInset: 'never',
    backgroundColor: '#000000',
    preferredContentMode: 'mobile',
    allowsLinkPreview: false,
  },
  plugins: {
    LocalNotifications: {
      // The page plays its own sound while the app is open.
      presentationOptions: [],
    },
  },
}

export default config
