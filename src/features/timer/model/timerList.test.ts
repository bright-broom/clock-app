import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import {
  __resetTimerList,
  MAX_TIMERS,
  parseTimerList,
  TIMER_LIST_STORAGE_KEY,
  timerListActions,
  useTimerList,
} from './timerList'
import { __resetTimerStore, getTimerActions, useTimer } from './useTimer'

describe('timerList', () => {
  beforeEach(() => {
    window.localStorage.clear()
    __resetTimerList()
    __resetTimerStore()
  })

  it('adds a timer, selects it, and cleans up after deleting it', () => {
    const { result } = renderHook(() => useTimerList())
    act(() => timerListActions.add())

    const added = result.current.items[1]
    expect(result.current.selectedId).toBe(added?.id)
    expect(added?.slot).toBe(1)

    act(() => getTimerActions(added?.id ?? '').setDuration(60_000))
    const key = `clock-app:timer:v2:${added?.id}`
    expect(window.localStorage.getItem(key)).not.toBeNull()

    act(() => timerListActions.remove(added?.id ?? ''))
    expect(result.current).toMatchObject({ selectedId: 'main' })
    expect(result.current.items).toHaveLength(1)
    expect(window.localStorage.getItem(key)).toBeNull()
  })

  it('never deletes the first timer and stops at the limit', () => {
    const { result } = renderHook(() => useTimerList())
    act(() => {
      timerListActions.remove('main')
      for (let i = 0; i < MAX_TIMERS + 3; i += 1) timerListActions.add()
    })

    expect(result.current.items[0]?.id).toBe('main')
    expect(result.current.items).toHaveLength(MAX_TIMERS)
    expect(new Set(result.current.items.map(({ slot }) => slot)).size).toBe(
      MAX_TIMERS
    )
  })

  it('runs timers independently', () => {
    const { result } = renderHook(() => ({
      main: useTimer(),
      tea: useTimer('tea'),
    }))
    act(() => result.current.tea.actions.start())

    expect(result.current.tea.state.status).toBe('running')
    expect(result.current.main.state.status).toBe('idle')
  })

  it('sets the whole length when switching to focus and rest', () => {
    const { result } = renderHook(() => useTimer())
    act(() => timerListActions.startCycleMode('main'))
    expect(result.current.state.durationMs).toBe(115 * 60_000)

    act(() => timerListActions.setCycle('main', null))
    expect(result.current.state.durationMs).toBe(15 * 60_000)
  })

  it('keeps its own selection when another tab changes the list', () => {
    const { result } = renderHook(() => useTimerList())
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: TIMER_LIST_STORAGE_KEY,
          newValue: JSON.stringify({
            items: [
              { id: 'main', slot: 0, name: '', cycle: null },
              { id: 'tea', slot: 1, name: '紅茶', cycle: null },
            ],
            selectedId: 'tea',
          }),
        })
      )
    })

    expect(result.current.items[1]?.name).toBe('紅茶')
    expect(result.current.selectedId).toBe('main')
  })

  it.each([
    null,
    '{',
    'null',
    '{"items":3}',
    '{"items":[]}',
    '{"items":[{"id":"tea","slot":1,"name":""}]}',
  ])('starts with one timer for %s', (raw) => {
    expect(parseTimerList(raw).items).toHaveLength(1)
  })

  it('drops broken and clashing entries', () => {
    const { items } = parseTimerList(
      JSON.stringify({
        items: [
          { id: 'main', slot: 0, name: 'x'.repeat(99) },
          { id: 'a', slot: 0, name: '' },
          { id: '../b', slot: 2, name: '' },
          { id: 'c', slot: 99, name: '' },
        ],
      })
    )
    expect(items).toHaveLength(1)
    expect(items[0]?.name).toHaveLength(24)
  })
})
