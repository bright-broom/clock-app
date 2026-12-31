import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type * as NativeModule from '@/lib/native'
import { __resetClockSettings } from '@/lib/settings/clockSettings'
import { IntlWrapper } from '@/test'

import { SettingsButton } from './SettingsButton'
import { TabBar } from './TabBar'

const navigation = vi.hoisted(() => ({
  pathname: '/ja',
  push: vi.fn(),
}))

const native = vi.hoisted(() => ({ isNativeApp: false }))

vi.mock('@/lib/native', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeModule>()),
  get isNativeApp() {
    return native.isNativeApp
  },
}))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: navigation.push }),
}))

beforeEach(() => {
  navigation.pathname = '/ja'
  navigation.push.mockClear()
  window.localStorage.clear()
  __resetClockSettings()
  document.documentElement.dataset.colorTheme = 'minimal'
  document.documentElement.classList.remove('light')
})

describe('TabBar', () => {
  function renderTabs(pathname: string) {
    navigation.pathname = pathname
    render(
      <IntlWrapper locale="ja">
        <TabBar />
      </IntlWrapper>
    )
  }

  it('links every tool and marks the current one', () => {
    renderTabs('/ja/timer')

    const tabs = within(
      screen.getByRole('navigation', { name: 'メインメニュー' })
    ).getAllByRole('link')
    expect(tabs.map((tab) => tab.getAttribute('href'))).toEqual([
      '/ja',
      '/ja/timer',
      '/ja/stopwatch',
      '/ja/world-clock',
    ])
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(
      'タイマー'
    )
  })

  it.each([
    ['/ja', '時計'],
    ['/ja/', '時計'],
    ['/ja/time-in/tokyo', '世界時計'],
    ['/ja/utc-converter/', '世界時計'],
  ])('keeps the right tab current on %s', (pathname, label) => {
    renderTabs(pathname)
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(
      label
    )
  })

  it('marks no tab on the privacy page', () => {
    renderTabs('/ja/privacy')
    expect(screen.queryByRole('link', { current: 'page' })).toBeNull()
  })
})

describe('SettingsButton', () => {
  function openSettings() {
    render(
      <IntlWrapper locale="ja">
        <SettingsButton />
      </IntlWrapper>
    )
    screen.getByRole('button', { name: '設定' }).focus()
    fireEvent.click(screen.getByRole('button', { name: '設定' }))
    return screen.getByRole('dialog', { name: '設定' })
  }

  it('opens and closes the settings', () => {
    const dialog = openSettings()

    // Browsers turn Escape into a cancel event on the dialog.
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '設定' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: '設定' }))
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the current tool when the language changes', () => {
    navigation.pathname = '/ja/timer'
    openSettings()

    const language = screen.getByRole('combobox', { name: '言語' })
    expect(within(language).getAllByRole('option')).toHaveLength(7)
    expect(language).toHaveValue('ja')

    fireEvent.change(language, { target: { value: 'en' } })
    expect(navigation.push).toHaveBeenCalledWith('/en/timer')
  })

  it('changes and persists the color theme', () => {
    openSettings()
    fireEvent.click(screen.getByRole('button', { name: 'CorpIT' }))

    expect(document.documentElement.dataset.colorTheme).toBe('corpit')
    expect(window.localStorage.getItem('clock-app:color-theme')).toBe('corpit')
    expect(screen.getByRole('button', { name: 'CorpIT' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('switches between light and dark and remembers it', () => {
    openSettings()

    fireEvent.click(screen.getByRole('button', { name: 'ライト' }))
    expect(document.documentElement).toHaveClass('light')
    expect(window.localStorage.getItem('clock-app:appearance')).toBe('light')

    fireEvent.click(screen.getByRole('button', { name: 'ダーク' }))
    expect(document.documentElement).not.toHaveClass('light')
  })

  it('saves the time format and the seconds setting', () => {
    openSettings()

    fireEvent.click(screen.getByRole('button', { name: '12時間' }))
    fireEvent.click(screen.getByRole('switch', { name: '秒を表示' }))

    expect(
      JSON.parse(window.localStorage.getItem('clock-app:settings:v1') ?? '')
    ).toEqual({ hour12: true, showSeconds: false })
  })

  it.each([
    ['App Store', 'https://apps.apple.com/app/id6852049976'],
    ['Microsoft Store', 'https://apps.microsoft.com/detail/9PM6MF8GVG9L'],
  ])('links to the %s on the web, but not when installed', (name, href) => {
    openSettings()

    const link = screen.getByRole('link', { name })
    expect(link).toHaveAttribute('href', href)
    expect(link).toHaveClass('[@media(display-mode:standalone)]:hidden')
  })

  it('does not link to the stores inside the iOS app', () => {
    native.isNativeApp = true
    try {
      openSettings()
      expect(screen.queryByRole('link', { name: 'App Store' })).toBeNull()
      expect(screen.queryByRole('link', { name: 'Microsoft Store' })).toBeNull()
    } finally {
      native.isNativeApp = false
    }
  })
})
