// A focus/rest timer is one countdown over its whole length. The current phase
// follows from the elapsed time, so pausing and restoring need nothing extra.

export type TimerCycle = {
  focusMs: number
  restMs: number
  rounds: number
}

export type CyclePhase = {
  index: number
  kind: 'focus' | 'rest'
  round: number
  durationMs: number
  remainingMs: number
}

const MINUTE_MS = 60_000

export const DEFAULT_CYCLE: TimerCycle = {
  focusMs: 25 * MINUTE_MS,
  restMs: 5 * MINUTE_MS,
  rounds: 4,
}

export const CYCLE_LIMITS = {
  focusMs: { min: 5 * MINUTE_MS, max: 90 * MINUTE_MS, step: 5 * MINUTE_MS },
  restMs: { min: MINUTE_MS, max: 30 * MINUTE_MS, step: MINUTE_MS },
  rounds: { min: 1, max: 10, step: 1 },
} as const

// The last round has no rest after it.
export function cycleDuration({ focusMs, restMs, rounds }: TimerCycle): number {
  return rounds * focusMs + (rounds - 1) * restMs
}

export function cyclePhaseAt(cycle: TimerCycle, elapsedMs: number): CyclePhase {
  const lastIndex = cycle.rounds * 2 - 2
  const roundMs = cycle.focusMs + cycle.restMs
  const elapsed = Math.max(0, elapsedMs)
  const inRound = elapsed % roundMs
  const isRest = inRound >= cycle.focusMs
  const index = Math.floor(elapsed / roundMs) * 2 + (isRest ? 1 : 0)

  if (index > lastIndex || elapsed >= cycleDuration(cycle)) {
    return {
      index: lastIndex,
      kind: 'focus',
      round: cycle.rounds,
      durationMs: cycle.focusMs,
      remainingMs: 0,
    }
  }

  return {
    index,
    kind: isRest ? 'rest' : 'focus',
    round: Math.floor(index / 2) + 1,
    durationMs: isRest ? cycle.restMs : cycle.focusMs,
    remainingMs: (isRest ? roundMs : cycle.focusMs) - inRound,
  }
}

export type CycleBell = { at: number; next: 'focus' | 'rest' }

// Every change of phase before the end. The end itself is the timer's own.
export function cycleBells(cycle: TimerCycle, endsAt: number): CycleBell[] {
  const startedAt = endsAt - cycleDuration(cycle)
  const bells: CycleBell[] = []

  for (let round = 0; round < cycle.rounds - 1; round += 1) {
    const roundStart = startedAt + round * (cycle.focusMs + cycle.restMs)
    bells.push(
      { at: roundStart + cycle.focusMs, next: 'rest' },
      { at: roundStart + cycle.focusMs + cycle.restMs, next: 'focus' }
    )
  }

  return bells
}

export function parseCycle(raw: unknown): TimerCycle | null {
  if (typeof raw !== 'object' || raw === null) return null

  const candidate = raw as Record<string, unknown>
  const valid = (['focusMs', 'restMs', 'rounds'] as const).every((key) => {
    const value = candidate[key]
    const { min, max } = CYCLE_LIMITS[key]
    return (
      typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value >= min &&
      value <= max
    )
  })

  return valid
    ? {
        focusMs: candidate.focusMs as number,
        restMs: candidate.restMs as number,
        rounds: candidate.rounds as number,
      }
    : null
}
