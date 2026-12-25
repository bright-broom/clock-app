import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { locales } from '../i18n'

import { cityCatalog, resolveCity, searchCities } from './cityCatalog'
import {
  __resetCityStore,
  addCity,
  CITIES_STORAGE_KEY,
  MAX_CITIES,
  moveCity,
  parseCityIds,
  removeCity,
  useCities,
} from './cityStore'
import { dayOffset, formatClockInZone, zoneDifferenceMinutes } from './zonedDay'

describe('city catalog', () => {
  it('has unique slugs, real time zones, and a name in every language', () => {
    expect(new Set(cityCatalog.map(({ slug }) => slug)).size).toBe(
      cityCatalog.length
    )
    for (const { names, slug, timeZone } of cityCatalog) {
      expect(
        () => new Intl.DateTimeFormat('en', { timeZone }),
        slug
      ).not.toThrow()
      for (const locale of locales) {
        expect(names[locale], `${slug} ${locale}`).toMatch(/\S/)
      }
    }
  })

  it('finds cities by local name, English name, and without accents', () => {
    const slugs = (query: string, locale: 'ja' | 'es' = 'ja') =>
      searchCities(query, locale).map(({ slug }) => slug)

    expect(slugs('大阪')).toEqual(['osaka'])
    expect(slugs('los ang')).toEqual(['los-angeles'])
    expect(slugs('pekin', 'es')).toEqual(['beijing'])
    expect(slugs('tahiti')).toEqual(['Pacific/Tahiti'])
    expect(slugs('存在しない')).toEqual([])
  })

  it('resolves only known ids', () => {
    expect(resolveCity('tokyo')?.timeZone).toBe('Asia/Tokyo')
    expect(resolveCity('Pacific/Tahiti')?.names.ja).toBe('Tahiti')
    expect(resolveCity('Mars/Base')).toBeNull()
  })
})

describe('city list', () => {
  beforeEach(() => {
    window.localStorage.clear()
    __resetCityStore()
  })

  const slugs = (cities: { slug: string }[]) => cities.map(({ slug }) => slug)

  it('adds, reorders, removes, and saves', () => {
    const { result } = renderHook(() => useCities())
    expect(slugs(result.current)).toEqual([
      'tokyo',
      'london',
      'new-york',
      'sydney',
    ])

    act(() => {
      addCity('osaka')
      addCity('osaka')
      moveCity('osaka', -1)
      moveCity('tokyo', -1)
      removeCity('london')
    })

    const expected = ['tokyo', 'new-york', 'osaka', 'sydney']
    expect(slugs(result.current)).toEqual(expected)
    expect(
      JSON.parse(window.localStorage.getItem(CITIES_STORAGE_KEY) ?? '')
    ).toEqual(expected)
  })

  it('restores an emptied list but not broken data', () => {
    expect(parseCityIds('[]')).toEqual([])
    expect(parseCityIds('["osaka","nowhere",1,"osaka"]')).toEqual(['osaka'])
    expect(parseCityIds('{')).toHaveLength(4)
    expect(parseCityIds('{"a":1}')).toHaveLength(4)
  })

  it('stops at the limit', () => {
    const { result } = renderHook(() => useCities())
    act(() => cityCatalog.forEach(({ slug }) => addCity(slug)))
    expect(result.current).toHaveLength(MAX_CITIES)
  })

  it('follows changes from another tab', () => {
    const { result } = renderHook(() => useCities())
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: CITIES_STORAGE_KEY,
          newValue: '["paris"]',
        })
      )
    })
    expect(slugs(result.current)).toEqual(['paris'])
  })
})

describe('comparing zones', () => {
  const instant = new Date('2024-01-15T18:30:00.000Z')

  it('measures differences, including half hours and the date line', () => {
    expect(
      zoneDifferenceMinutes(instant, 'America/New_York', 'Asia/Tokyo')
    ).toBe(-14 * 60)
    expect(zoneDifferenceMinutes(instant, 'Asia/Kathmandu', 'UTC')).toBe(345)
    expect(dayOffset(instant, 'Asia/Tokyo', instant, 'Europe/London')).toBe(1)
    expect(dayOffset(instant, 'Europe/London', instant, 'Asia/Tokyo')).toBe(-1)
  })

  it('writes midnight and midday in both formats', () => {
    const midnight = new Date('2024-01-15T00:05:00.000Z')
    expect(formatClockInZone(midnight, 'en', 'UTC', false)).toBe('00:05')
    expect(formatClockInZone(midnight, 'en', 'UTC', true)).toMatch(
      /^12:05\sAM$/
    )
  })
})
