import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const project = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8')
const settings = project.match(/buildSettings = \{[\s\S]*?\n\t\t\t\};/g) ?? []

const settingsOf = (bundleId: string) =>
  settings.filter((block) =>
    block.includes(`PRODUCT_BUNDLE_IDENTIFIER = ${bundleId};`)
  )

// iOS 17 has no SwiftUICore. A required link crashes the app at launch there.
describe('iOS project', () => {
  it('links SwiftUICore weakly in the app', () => {
    const app = settingsOf('dev.brightbroom.clock')
    expect(app).toHaveLength(2)
    for (const block of app)
      expect(block).toMatch(/"-weak_framework",\s*SwiftUICore,/)
  })

  it('does not link SwiftUICore in the widget, where the linker rejects it', () => {
    const widget = settingsOf('dev.brightbroom.clock.widget')
    expect(widget).toHaveLength(2)
    for (const block of widget) expect(block).not.toContain('SwiftUICore')
  })
})
