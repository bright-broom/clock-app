import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { IntlWrapper } from '@/test'

import { __resetTimerList } from '../model/timerList'
import { __resetTimerStore } from '../model/useTimer'
import { __resetTimerAlarmStore } from '../model/useTimerAlarm'

import { Timer } from './Timer'

describe('Timer', () => {
  const originalAudioContext = Object.getOwnPropertyDescriptor(
    window,
    'AudioContext'
  )

  beforeEach(() => {
    __resetTimerStore()
    __resetTimerList()
    __resetTimerAlarmStore()
    window.localStorage.clear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T01:30:45.000Z'))
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: class {
        state: AudioContextState = 'running'
        close = vi.fn(() => Promise.resolve())
        resume = vi.fn(() => Promise.resolve())
      },
    })
  })

  afterEach(() => {
    __resetTimerStore()
    __resetTimerList()
    __resetTimerAlarmStore()
    window.localStorage.clear()
    vi.useRealTimers()
    if (originalAudioContext) {
      Object.defineProperty(window, 'AudioContext', originalAudioContext)
    } else {
      Reflect.deleteProperty(window, 'AudioContext')
    }
  })

  function renderTimer() {
    return render(
      <IntlWrapper locale="ja">
        <Timer />
      </IntlWrapper>
    )
  }

  it('renders the default duration and accessible controls', () => {
    renderTimer()

    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 00 時間 15 分 00 秒'
    )
    expect(screen.getByRole('button', { name: '開始' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'リセット' })).toBeDisabled()
    const soundButton = screen.getByRole('button', { name: '完了音：オン' })
    expect(soundButton).toHaveAttribute('aria-pressed', 'true')
    expect(soundButton).toHaveAttribute('data-availability', 'unprepared')
    expect(screen.queryByText('時間を設定')).not.toBeInTheDocument()
    expect(screen.queryByText('タイマーを設定しました')).not.toBeInTheDocument()
  })

  it('toggles the completion sound from a dedicated button', () => {
    renderTimer()

    const soundButton = screen.getByRole('button', { name: '完了音：オン' })
    expect(soundButton).toHaveAttribute('data-state', 'on')

    fireEvent.click(soundButton)

    expect(
      screen.getByRole('button', { name: '完了音：オフ' })
    ).toHaveAttribute('data-state', 'off')
  })

  it('applies a preset and counts down without drift', () => {
    renderTimer()
    fireEvent.click(screen.getByRole('button', { name: '1 分' }))
    fireEvent.click(screen.getByRole('button', { name: '開始' }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 00 時間 00 分 59 秒'
    )
    expect(screen.getByRole('button', { name: '一時停止' })).toBeEnabled()
  })

  it('accepts direct numeric input and clamps each duration field', () => {
    renderTimer()
    const hours = screen.getByLabelText('時')
    const minutes = screen.getByLabelText('分')
    const seconds = screen.getByLabelText('秒')

    expect(hours).toHaveAttribute('inputmode', 'numeric')
    fireEvent.change(hours, { target: { value: '2' } })
    fireEvent.change(minutes, { target: { value: '30' } })
    fireEvent.change(seconds, { target: { value: '15' } })

    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 02 時間 30 分 15 秒'
    )

    fireEvent.change(minutes, { target: { value: '99' } })
    expect(minutes).toHaveValue(59)
    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 02 時間 59 分 15 秒'
    )
  })

  it('provides large step controls and keeps presets available', () => {
    renderTimer()

    expect(screen.getByRole('button', { name: '15 分' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(screen.getByRole('button', { name: '分を増やす' }))
    expect(screen.getByLabelText('分')).toHaveValue(16)

    fireEvent.click(screen.getByRole('button', { name: '分を減らす' }))
    expect(screen.getByLabelText('分')).toHaveValue(15)

    const presetButtons = within(
      screen.getByRole('group', { name: 'プリセット' })
    ).getAllByRole('button')
    expect(presetButtons.map((button) => button.textContent)).toEqual([
      '1 分',
      '5 分',
      '15 分',
    ])

    fireEvent.click(screen.getByRole('button', { name: '15 分' }))
    expect(screen.getByLabelText('分')).toHaveValue(15)
    expect(screen.getByRole('button', { name: '15 分' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('takes the duration controls away while running', () => {
    renderTimer()
    fireEvent.click(screen.getByRole('button', { name: '開始' }))

    expect(screen.queryByLabelText('分')).toBeNull()
    expect(screen.queryByRole('button', { name: '分を増やす' })).toBeNull()
    expect(screen.queryByRole('button', { name: '15 分' })).toBeNull()
  })

  it('adds a minute while running', () => {
    renderTimer()
    fireEvent.click(screen.getByRole('button', { name: '1 分' }))
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    fireEvent.click(screen.getByRole('button', { name: '＋1分' }))

    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 00 時間 02 分 00 秒'
    )
  })

  it('runs several named timers and switches between them', () => {
    renderTimer()
    fireEvent.change(screen.getByRole('textbox', { name: '名前' }), {
      target: { value: 'パスタ' },
    })
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    fireEvent.click(screen.getByRole('button', { name: 'タイマーを追加' }))

    expect(screen.getByRole('button', { name: '開始' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: '5 分' }))
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    const others = within(screen.getByRole('list', { name: 'ほかのタイマー' }))
    expect(others.getByRole('button')).toHaveTextContent('パスタ14:00')
    expect(screen.getByRole('timer')).toHaveTextContent('4:00')

    fireEvent.click(others.getByRole('button'))
    expect(screen.getByRole('timer')).toHaveTextContent('14:00')
    fireEvent.click(screen.getByRole('button', { name: 'タイマー 2を削除' }))
    expect(screen.queryByRole('list', { name: 'ほかのタイマー' })).toBeNull()
  })

  it('moves from focus to rest in a repeating timer', () => {
    renderTimer()
    fireEvent.click(screen.getByRole('button', { name: '集中と休憩' }))
    fireEvent.click(screen.getByRole('button', { name: '回数を減らす' }))
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    expect(screen.getByText('集中 1/3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '＋1分' })).toBeNull()

    act(() => {
      vi.advanceTimersByTime(25 * 60_000)
    })
    expect(screen.getByText('休憩 1/3')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('5:00')
  })

  it('pauses, resumes, and resets', () => {
    renderTimer()
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }))

    const pausedLabel = screen.getByRole('timer').getAttribute('aria-label')
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', pausedLabel)

    fireEvent.click(screen.getByRole('button', { name: '再開' }))
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }))
    fireEvent.click(screen.getByRole('button', { name: 'リセット' }))
    expect(screen.getByRole('timer')).toHaveAttribute(
      'aria-label',
      '残り 00 時間 15 分 00 秒'
    )
  })

  it('announces completion without making every second live', () => {
    renderTimer()
    fireEvent.change(screen.getByLabelText('分'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('秒'), { target: { value: '1' } })
    fireEvent.click(screen.getByRole('button', { name: '開始' }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByRole('timer')).toHaveAttribute('aria-live', 'off')
    expect(screen.getAllByText('タイマーが終了しました')).toHaveLength(2)
  })

  it('supports keyboard operation outside form controls', () => {
    renderTimer()

    fireEvent.keyDown(document, { code: 'Space' })
    expect(screen.getByRole('button', { name: '一時停止' })).toBeEnabled()

    fireEvent.keyDown(document, { key: 'r' })
    expect(screen.getByRole('button', { name: 'リセット' })).toBeDisabled()
  })

  it('does not intercept shortcuts while editing the duration', () => {
    renderTimer()
    const seconds = screen.getByLabelText('秒')

    fireEvent.keyDown(seconds, { code: 'Space' })

    expect(screen.getByRole('button', { name: '開始' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: '一時停止' })).toBeNull()
  })

  it('does not intercept Space while a link is focused', () => {
    render(
      <IntlWrapper locale="ja">
        <a href="https://example.com">外部リンク</a>
        <Timer />
      </IntlWrapper>
    )
    const link = screen.getByRole('link', { name: '外部リンク' })
    link.focus()

    fireEvent.keyDown(link, { code: 'Space' })

    expect(screen.getByRole('button', { name: '開始' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: '一時停止' })).toBeNull()
  })

  it('does not intercept modified shortcuts', () => {
    renderTimer()

    fireEvent.keyDown(document, { code: 'Space', metaKey: true })

    expect(screen.getByRole('button', { name: '開始' })).toBeEnabled()
  })
})
