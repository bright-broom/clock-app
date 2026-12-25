'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { isInteractiveEventTarget } from '@/components/ui/isInteractiveEventTarget'
import { useKeepAwake } from '@/lib/native'

import { MAX_LAPS, toStopwatchParts } from '../model/stopwatchMachine'
import { useStopwatch } from '../model/useStopwatch'

import { LapList } from './LapList'
import { StopwatchControls } from './StopwatchControls'
import { StopwatchDisplay } from './StopwatchDisplay'

export function Stopwatch() {
  const t = useTranslations('stopwatch')
  const { state, actions } = useStopwatch()
  useKeepAwake(state.status === 'running')
  const [announcement, setAnnouncement] = useState('')
  const previousStatus = useRef(state.status)
  const { hours, minutes, seconds } = toStopwatchParts(state.elapsedMs)
  const titleTime = `${hours}:${minutes}:${seconds}`

  useEffect(() => {
    if (previousStatus.current !== state.status) {
      setAnnouncement(t(`status.${state.status}`))
      previousStatus.current = state.status
    }
  }, [state.status, t])

  useEffect(() => {
    if (state.status === 'idle') {
      return
    }

    const originalTitle = document.title
    document.title = `${titleTime} · ${t('label')}`

    return () => {
      document.title = originalTitle
    }
  }, [state.status, t, titleTime])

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
          actions.start()
        }
      } else if (event.key.toLowerCase() === 'r') {
        actions.reset()
      } else if (event.key.toLowerCase() === 'l') {
        actions.lap()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [actions, state.status])

  const laps = state.laps ?? []

  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <div className="pt-[4svh] short:pt-0">
        <StopwatchDisplay elapsedMs={state.elapsedMs} status={state.status} />
      </div>
      <div className="flex-1">
        {laps.length > 0 ? <LapList splits={laps} /> : null}
      </div>
      <div className="sticky bottom-20 bg-background pb-3 pt-2 md:bottom-0">
        <StopwatchControls
          status={state.status}
          canLap={laps.length < MAX_LAPS}
          onStart={actions.start}
          onPause={actions.pause}
          onReset={actions.reset}
          onLap={actions.lap}
        />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <p className="sr-only" aria-live="polite">
        {laps.length > 0 ? t('lapNumber', { number: laps.length }) : null}
      </p>
    </div>
  )
}
