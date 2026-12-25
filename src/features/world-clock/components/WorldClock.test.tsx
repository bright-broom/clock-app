import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { __resetClockSettings } from '@/lib/settings/clockSettings'
import { __resetCityStore } from '@/lib/time/cityStore'
import { __resetCurrentTimeStore } from '@/lib/time/currentTime'
import { IntlWrapper } from '@/test'

import { CityTimeCard } from './CityTimeCard'
import { WorldClockList } from './WorldClockList'

vi.mock('@/lib/time/browserTimeZone', () => ({
  getBrowserTimeZone: () => 'Asia/Tokyo',
}))

describe('world clock components', () => {
  beforeEach(() => {
    window.localStorage.clear()
    __resetCityStore()
    __resetClockSettings()
    __resetCurrentTimeStore()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T01:30:45.000Z'))
  })

  afterEach(() => {
    __resetCurrentTimeStore()
    vi.useRealTimers()
  })

  function renderList() {
    return render(
      <IntlWrapper locale="ja">
        <WorldClockList locale="ja" />
      </IntlWrapper>
    )
  }

  const times = () =>
    screen.getAllByRole('timer').map((timer) => timer.textContent)

  it('shows each chosen city with its time, difference, and page', () => {
    renderList()

    expect(screen.getByRole('link', { name: /東京/ })).toHaveAttribute(
      'href',
      '/ja/time-in/tokyo'
    )
    expect(times()).toEqual(['10:30', '01:30', '20:30', '12:30'])
    expect(screen.getByText('時差なし')).toBeInTheDocument()
    expect(screen.getByText('−14時間 · 昨日')).toBeInTheDocument()
  })

  it('updates every city from the same clock', () => {
    renderList()
    act(() => {
      vi.advanceTimersByTime(15_000)
    })
    expect(times()).toEqual(['10:31', '01:31', '20:31', '12:31'])
  })

  it('moves every city together with the slider and returns to now', () => {
    renderList()
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1200' } })
    expect(times()).toEqual(['20:00', '11:00', '06:00', '22:00'])

    fireEvent.click(screen.getByRole('button', { name: '今に戻る' }))
    expect(times()).toEqual(['10:30', '01:30', '20:30', '12:30'])
  })

  it('moves the time by dragging a band', () => {
    const { container } = renderList()
    const band = container.querySelector('[data-day-band]') as HTMLElement
    band.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect

    fireEvent(
      band,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 200 })
    )
    expect(times()[0]).toBe('12:00')
  })

  it('finds and adds a city', () => {
    renderList()
    fireEvent.click(screen.getByRole('button', { name: '都市を追加' }))
    const dialog = within(screen.getByRole('dialog', { name: '都市を追加' }))

    fireEvent.change(dialog.getByRole('searchbox'), {
      target: { value: 'ホノルル' },
    })
    fireEvent.click(dialog.getByRole('button', { name: /ホノルル/ }))
    expect(times()).toHaveLength(5)
    expect(times()[4]).toBe('15:30')

    fireEvent.change(dialog.getByRole('searchbox'), {
      target: { value: 'zzzz' },
    })
    expect(dialog.getByRole('status')).toBeInTheDocument()
  })

  it('reorders and removes cities', () => {
    renderList()
    fireEvent.click(screen.getByRole('button', { name: '編集' }))
    expect(screen.getByRole('button', { name: '東京を上へ' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: '東京を下へ' }))
    fireEvent.click(screen.getByRole('button', { name: 'シドニーを削除' }))
    fireEvent.click(screen.getByRole('button', { name: '完了' }))

    expect(times()).toEqual(['01:30', '10:30', '20:30'])
  })

  it('renders a city time and long-form date', () => {
    render(
      <IntlWrapper locale="en">
        <CityTimeCard locale="en" timeZone="America/New_York" />
      </IntlWrapper>
    )

    expect(screen.getByRole('timer')).toHaveTextContent('20:30:45')
    expect(screen.getByText('Sunday, January 14, 2024')).toBeInTheDocument()
  })
})
