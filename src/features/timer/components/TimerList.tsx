'use client'

import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

import { CloseIcon, PlusIcon } from '@/components/ui/AppIcons'

import {
  MAX_TIMERS,
  timerListActions,
  useTimerList,
  type TimerEntry,
} from '../model/timerList'
import { toTimerParts } from '../model/timerMachine'
import { toTimerView } from '../model/timerView'
import { MAIN_TIMER_ID, useTimer } from '../model/useTimer'

import { useTimerName } from './useTimerName'

function TimerRow({ entry }: { entry: TimerEntry }) {
  const t = useTranslations('timer')
  const name = useTimerName(entry)
  const { state } = useTimer(entry.id)
  const { hours, minutes, seconds } = toTimerParts(
    toTimerView(state, entry.cycle).remainingMs
  )
  const time =
    hours === '00'
      ? `${Number(minutes)}:${seconds}`
      : `${Number(hours)}:${minutes}:${seconds}`

  return (
    <li className="flex items-center border-t border-foreground/15">
      <button
        type="button"
        onClick={() => timerListActions.select(entry.id)}
        className="flex min-h-[56px] min-w-0 flex-1 touch-manipulation items-center justify-between gap-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="truncate">{name}</span>
        <span
          className={
            state.status === 'running'
              ? 'text-foreground'
              : state.status === 'completed'
                ? 'font-semibold text-foreground'
                : 'text-foreground-muted'
          }
        >
          {state.status === 'completed' ? t('done') : time}
        </span>
      </button>
      {entry.id === MAIN_TIMER_ID ? (
        <span className="w-11" />
      ) : (
        <button
          type="button"
          onClick={() => timerListActions.remove(entry.id)}
          aria-label={t('remove', { name })}
          className="icon-button -mr-2 ml-1"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </li>
  )
}

export function TimerList({ trailing }: { trailing: ReactNode }) {
  const t = useTranslations('timer')
  const { items, selectedId } = useTimerList()
  const others = items.filter(({ id }) => id !== selectedId)

  return (
    <div>
      {others.length > 0 ? (
        <ul aria-label={t('others')}>
          {others.map((entry) => (
            <TimerRow key={entry.id} entry={entry} />
          ))}
        </ul>
      ) : null}
      <div className="flex min-h-[56px] items-center justify-between gap-4 border-t border-foreground/15">
        {items.length < MAX_TIMERS ? (
          <button
            type="button"
            onClick={() => timerListActions.add()}
            className="flex min-h-[44px] touch-manipulation items-center gap-2 text-left text-foreground-muted transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <PlusIcon className="h-5 w-5" />
            {t('add')}
          </button>
        ) : (
          <span />
        )}
        {trailing}
      </div>
    </div>
  )
}
