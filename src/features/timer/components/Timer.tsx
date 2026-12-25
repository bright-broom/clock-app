'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { isInteractiveEventTarget } from '@/components/ui/isInteractiveEventTarget'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { defaultLocale, isLocale } from '@/lib'
import { useKeepAwake, useTimerNotificationDenied } from '@/lib/native'
import { useClockSettings } from '@/lib/settings'
import { formatClockInZone } from '@/lib/time'
import { getBrowserTimeZone } from '@/lib/time/client'

import {
  MAX_NAME_LENGTH,
  timerListActions,
  useTimerList,
  type TimerEntry,
} from '../model/timerList'
import { toTimerParts } from '../model/timerMachine'
import { toTimerView } from '../model/timerView'
import { MAIN_TIMER_ID, useTimer } from '../model/useTimer'
import { useTimerAlarm } from '../model/useTimerAlarm'

import { CyclePicker } from './CyclePicker'
import { DurationPicker } from './DurationPicker'
import { SoundToggleButton } from './SoundToggleButton'
import { TimerControls } from './TimerControls'
import { TimerDisplay } from './TimerDisplay'
import { TimerLevel } from './TimerLevel'
import { TimerList } from './TimerList'
import { useTimerName } from './useTimerName'

const MINUTE_MS = 60_000

function SelectedTimer({ entry }: { entry: TimerEntry }) {
  const t = useTranslations('timer')
  const rawLocale = useLocale()
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale
  const { hour12 } = useClockSettings()
  const { state, actions } = useTimer(entry.id)
  const view = toTimerView(state, entry.cycle)
  const name = useTimerName(entry)
  const notificationDenied = useTimerNotificationDenied()
  useKeepAwake(state.status === 'running')
  const [announcement, setAnnouncement] = useState('')
  const previousStatus = useRef(state.status)
  const {
    availability: alarmAvailability,
    enabled: soundEnabled,
    prepare: prepareAlarm,
    setEnabled: setSoundEnabled,
  } = useTimerAlarm()
  const active = state.status === 'running' || state.status === 'paused'
  const phaseLabel = view.phase
    ? t('phase', {
        phase: t(view.phase.kind),
        round: view.phase.round,
        rounds: entry.cycle?.rounds ?? 1,
      })
    : null

  useEffect(() => {
    if (previousStatus.current !== state.status) {
      setAnnouncement(
        state.status === 'idle' ? '' : t(`status.${state.status}`)
      )

      previousStatus.current = state.status
    }
  }, [state.status, t])

  useEffect(() => {
    if (!active) {
      return
    }

    const originalTitle = document.title
    const { hours, minutes, seconds } = toTimerParts(view.remainingMs)
    document.title = `${hours}:${minutes}:${seconds} · ${entry.name.trim() || t('label')}`

    return () => {
      document.title = originalTitle
    }
  }, [active, entry.name, t, view.remainingMs])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.querySelector('dialog[open]') ||
        isInteractiveEventTarget(event.target)
      ) {
        return
      }

      if (event.code === 'Space') {
        event.preventDefault()
        if (state.status === 'running') {
          actions.pause()
        } else {
          void prepareAlarm()
          actions.start()
        }
      } else if (event.key.toLowerCase() === 'r') {
        actions.reset()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [actions, prepareAlarm, state.status])

  const soundFailed =
    state.status === 'completed' &&
    soundEnabled &&
    (alarmAvailability === 'blocked' || alarmAvailability === 'unsupported')

  const withSound = (action: () => void) => () => {
    void prepareAlarm()
    action()
  }

  return (
    <div className="grid w-full flex-1 content-between gap-x-16 gap-y-6 md:grid-cols-2 md:content-center md:items-center">
      <TimerLevel level={active ? view.level : null} />

      <div
        className="flex min-w-0 flex-col self-center py-2"
        data-timer-region="display"
      >
        <div className="mb-3 flex min-h-[44px] items-center justify-between gap-4">
          <input
            type="text"
            aria-label={t('name')}
            autoComplete="off"
            maxLength={MAX_NAME_LENGTH}
            placeholder={name}
            value={entry.name}
            onChange={(event) =>
              timerListActions.rename(entry.id, event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            className="min-h-[44px] w-full min-w-0 rounded-lg bg-transparent text-base text-foreground placeholder:text-foreground-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          />
          {state.status === 'running' && state.endsAt !== null ? (
            <p className="shrink-0 text-sm text-foreground-muted">
              {t('endsAt', {
                time: formatClockInZone(
                  new Date(state.endsAt),
                  locale,
                  getBrowserTimeZone(),
                  hour12
                ),
              })}
            </p>
          ) : null}
        </div>
        <TimerDisplay remainingMs={view.remainingMs} status={state.status} />
        <p className="mt-3 min-h-[1.5rem] text-foreground-muted">
          {state.status === 'completed'
            ? t('status.completed')
            : state.status === 'paused'
              ? t('status.paused')
              : phaseLabel}
        </p>
      </div>

      <div
        className="flex w-full min-w-0 flex-col gap-4"
        data-timer-region="controls"
      >
        {active ? null : (
          <>
            <SegmentedControl
              label={t('mode')}
              value={entry.cycle ? 'cycle' : 'countdown'}
              onChange={(mode) =>
                mode === 'cycle'
                  ? timerListActions.startCycleMode(entry.id)
                  : timerListActions.setCycle(entry.id, null)
              }
              options={[
                { value: 'countdown', label: t('countdown') },
                { value: 'cycle', label: t('cycle') },
              ]}
            />
            {entry.cycle ? (
              <CyclePicker
                cycle={entry.cycle}
                onChange={(cycle) => timerListActions.setCycle(entry.id, cycle)}
              />
            ) : (
              <DurationPicker
                durationMs={state.durationMs}
                disabled={false}
                onChange={actions.setDuration}
              />
            )}
          </>
        )}
        <TimerControls
          status={state.status}
          canExtend={entry.cycle === null}
          canStart={state.durationMs > 0}
          onStart={withSound(actions.start)}
          onPause={actions.pause}
          onReset={actions.reset}
          onExtend={withSound(() => actions.extend(MINUTE_MS))}
        />
        <TimerList
          trailing={
            <SoundToggleButton
              availability={alarmAvailability}
              enabled={soundEnabled}
              onToggle={() => {
                const next = !soundEnabled
                setSoundEnabled(next)
                if (next) {
                  void prepareAlarm()
                }
              }}
            />
          }
        />
        {notificationDenied ? (
          <p className="text-xs leading-relaxed text-foreground-muted">
            {t('notificationsOff')}
          </p>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {soundFailed
          ? `${t('status.completed')}。${t('soundUnavailable')}`
          : announcement}
      </p>
    </div>
  )
}

export function Timer() {
  const { items, selectedId } = useTimerList()
  const entry =
    items.find(({ id }) => id === selectedId) ??
    items.find(({ id }) => id === MAIN_TIMER_ID)

  return entry ? <SelectedTimer key={entry.id} entry={entry} /> : null
}
