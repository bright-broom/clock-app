import { cyclePhaseAt, type CyclePhase, type TimerCycle } from './timerCycle'
import type { TimerState } from './timerMachine'

export type TimerView = {
  phase: CyclePhase | null
  remainingMs: number
  // 1 when full, 0 when done.
  level: number
}

export function toTimerView(
  state: TimerState,
  cycle: TimerCycle | null
): TimerView {
  const phase = cycle
    ? cyclePhaseAt(cycle, state.durationMs - state.remainingMs)
    : null
  const remainingMs = phase ? phase.remainingMs : state.remainingMs
  const durationMs = phase ? phase.durationMs : state.durationMs

  return {
    phase,
    remainingMs,
    level:
      durationMs > 0 ? Math.min(1, Math.max(0, remainingMs / durationMs)) : 0,
  }
}
