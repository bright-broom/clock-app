'use client'

import { playTimerAlarm } from './useTimerAlarm'

const CLAIM_STORAGE_KEY = 'clock-app:timer-alarm-claim:v1'
const MAIN_TIMER_ID = 'main'
const CLAIM_LOCK_NAME = 'clock-app:timer-alarm'
const CLAIM_VERSION = 1
const FALLBACK_SETTLE_MS = 32

type AlarmClaim = {
  completionKey: string
  claimedAt: number
  sourceId: string
  version: typeof CLAIM_VERSION
}

export type TimerAlarmRequestResult = 'played' | 'claimed' | 'unavailable'

let sourceId = ''

function getSourceId(): string {
  if (!sourceId) {
    sourceId =
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  }

  return sourceId
}

// One claim per timer: otherwise a second timer's bell would overwrite the
// first one's claim and another tab could ring it again.
function claimKey(timerId: string): string {
  return timerId === MAIN_TIMER_ID
    ? CLAIM_STORAGE_KEY
    : `${CLAIM_STORAGE_KEY}:${timerId}`
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

function parseClaim(raw: string | null): AlarmClaim | null {
  if (!raw) {
    return null
  }

  try {
    const candidate = JSON.parse(raw) as Partial<AlarmClaim>
    return candidate.version === CLAIM_VERSION &&
      typeof candidate.completionKey === 'string' &&
      candidate.completionKey.length > 0 &&
      candidate.completionKey.length <= 128 &&
      typeof candidate.claimedAt === 'number' &&
      Number.isSafeInteger(candidate.claimedAt) &&
      typeof candidate.sourceId === 'string' &&
      candidate.sourceId.length > 0 &&
      candidate.sourceId.length <= 128
      ? (candidate as AlarmClaim)
      : null
  } catch {
    return null
  }
}

function readClaim(storage: Storage | null, key: string): AlarmClaim | null {
  if (!storage) {
    return null
  }

  try {
    return parseClaim(storage.getItem(key))
  } catch {
    return null
  }
}

function writeClaim(storage: Storage, key: string, claim: AlarmClaim): boolean {
  try {
    storage.setItem(key, JSON.stringify(claim))
    return true
  } catch {
    return false
  }
}

function removeOwnClaim(storage: Storage, key: string, claim: AlarmClaim) {
  try {
    const current = readClaim(storage, key)
    if (
      current?.completionKey === claim.completionKey &&
      current.sourceId === claim.sourceId
    ) {
      storage.removeItem(key)
    }
  } catch {}
}

async function attemptWithExclusiveOwnership(
  completionKey: string,
  storage: Storage | null,
  key: string
): Promise<TimerAlarmRequestResult> {
  const existing = readClaim(storage, key)
  if (existing?.completionKey === completionKey) {
    return 'claimed'
  }

  if (!(await playTimerAlarm())) {
    return 'unavailable'
  }

  if (storage) {
    const claim: AlarmClaim = {
      version: CLAIM_VERSION,
      completionKey,
      claimedAt: Date.now(),
      sourceId: getSourceId(),
    }

    if (!writeClaim(storage, key, claim)) {
      // sound already played; ignore storage errors
    }
  }

  return 'played'
}

async function attemptWithStorageElection(
  completionKey: string,
  storage: Storage,
  key: string
): Promise<TimerAlarmRequestResult> {
  const existing = readClaim(storage, key)
  if (existing?.completionKey === completionKey) {
    return 'claimed'
  }

  const claim: AlarmClaim = {
    version: CLAIM_VERSION,
    completionKey,
    claimedAt: Date.now(),
    sourceId: getSourceId(),
  }

  if (!writeClaim(storage, key, claim)) {
    return attemptWithExclusiveOwnership(completionKey, null, key)
  }

  await new Promise((resolve) => setTimeout(resolve, FALLBACK_SETTLE_MS))
  const winner = readClaim(storage, key)
  if (
    winner?.completionKey !== completionKey ||
    winner.sourceId !== claim.sourceId
  ) {
    return 'claimed'
  }

  if (await playTimerAlarm()) {
    return 'played'
  }

  removeOwnClaim(storage, key, claim)
  return 'unavailable'
}

export async function requestTimerCompletionAlarm(
  completionKey: string,
  timerId: string = MAIN_TIMER_ID
): Promise<TimerAlarmRequestResult> {
  const key = claimKey(timerId)
  const storage = getStorage()

  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request(CLAIM_LOCK_NAME, { mode: 'exclusive' }, () =>
      attemptWithExclusiveOwnership(completionKey, storage, key)
    )
  }

  return storage
    ? attemptWithStorageElection(completionKey, storage, key)
    : attemptWithExclusiveOwnership(completionKey, null, key)
}

export function __resetTimerAlarmCoordinator() {
  sourceId = ''
  const storage = getStorage()
  if (storage) {
    try {
      storage.removeItem(CLAIM_STORAGE_KEY)
    } catch {}
  }
}
