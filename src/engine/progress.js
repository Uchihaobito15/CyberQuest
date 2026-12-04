
import { calculatePlayerStats } from './scoring'

export const STORAGE_KEY = 'cyberquest-progress-v1'
export const RECOVERY_BACKUP_KEY = `${STORAGE_KEY}-recovery-backup`

function normalizeResetVersion(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0
}

function normalizeResetId(value) {
  return typeof value === 'string' ? value : ''
}

export function createInitialProgress(missions, resetVersion = 0) {
  return {
    completedMissionIds: missions
      .filter((mission) => mission.status === 'completed')
      .map((mission) => mission.id),
    completedAt: {},
    resetVersion: normalizeResetVersion(resetVersion),
    resetId: '',
  }
}

function createEmptyProgress(resetVersion, resetId) {
  return {
    completedMissionIds: [],
    completedAt: {},
    resetVersion,
    resetId,
  }
}

export function validateProgress(rawProgress, missions) {
  const issues = []

  const unrecoverable = () => ({
    valid: false,
    recoverable: false,
    progress: null,
    issues,
  })

  if (
    !rawProgress ||
    typeof rawProgress !== 'object' ||
    Array.isArray(rawProgress)
  ) {
    issues.push({ code: 'INVALID_ROOT' })
    return unrecoverable()
  }

  if (!Array.isArray(missions)) {
    issues.push({ code: 'INVALID_MISSION_CATALOGUE' })
    return unrecoverable()
  }

  if (!Array.isArray(rawProgress.completedMissionIds)) {
    issues.push({ code: 'INVALID_COMPLETED_MISSION_IDS' })
    return unrecoverable()
  }

  const hasResetVersion =
    Object.prototype.hasOwnProperty.call(
      rawProgress,
      'resetVersion'
    )

  const hasResetId =
    Object.prototype.hasOwnProperty.call(
      rawProgress,
      'resetId'
    )

  let resetVersion = 0
  let resetId = ''

  // Legacy records had neither reset metadata field.
  if (!hasResetVersion && !hasResetId) {
    resetVersion = 0
    resetId = ''
  } else {
    if (!hasResetVersion || !hasResetId) {
      issues.push({ code: 'INCOMPLETE_RESET_METADATA' })
      return unrecoverable()
    }

    if (
      !Number.isSafeInteger(rawProgress.resetVersion) ||
      rawProgress.resetVersion < 0 ||
      typeof rawProgress.resetId !== 'string'
    ) {
      issues.push({ code: 'INVALID_RESET_METADATA' })
      return unrecoverable()
    }

    resetVersion = rawProgress.resetVersion
    resetId = rawProgress.resetId

    if (
      (resetVersion === 0 && resetId !== '') ||
      (resetVersion > 0 && resetId.trim() === '')
    ) {
      issues.push({ code: 'INCONSISTENT_RESET_METADATA' })
      return unrecoverable()
    }
  }

  const validMissionIds = new Set(
    missions.map((mission) => mission.id)
  )

  const completedMissionIds = []
  const seenIds = new Set()

  for (const id of rawProgress.completedMissionIds) {
    if (typeof id !== 'string') {
      issues.push({ code: 'INVALID_MISSION_ID' })
      continue
    }

    if (seenIds.has(id)) {
      issues.push({
        code: 'DUPLICATE_MISSION_ID',
        missionId: id,
      })
      continue
    }

    seenIds.add(id)

    if (!validMissionIds.has(id)) {
      issues.push({
        code: 'UNKNOWN_MISSION_ID',
        missionId: id,
      })
      continue
    }

    completedMissionIds.push(id)
  }

  const completedAt = {}

  if (
    !rawProgress.completedAt ||
    typeof rawProgress.completedAt !== 'object' ||
    Array.isArray(rawProgress.completedAt)
  ) {
    issues.push({ code: 'INVALID_COMPLETED_AT' })
  } else {
    for (const id of completedMissionIds) {
      const timestamp = rawProgress.completedAt[id]

      if (
        typeof timestamp === 'number' &&
        Number.isFinite(timestamp) &&
        timestamp > 0
      ) {
        completedAt[id] = timestamp
      } else {
        issues.push({
          code: 'MISSING_OR_INVALID_TIMESTAMP',
          missionId: id,
        })
      }
    }

    for (const id of Object.keys(rawProgress.completedAt)) {
      if (!validMissionIds.has(id)) {
        issues.push({
          code: 'UNKNOWN_TIMESTAMP_MISSION_ID',
          missionId: id,
        })
      } else if (!seenIds.has(id)) {
        issues.push({
          code: 'ORPHAN_TIMESTAMP',
          missionId: id,
        })
      }
    }
  }

  return {
    valid: issues.length === 0,
    recoverable: true,
    progress: {
      completedMissionIds,
      completedAt,
      resetVersion,
      resetId,
    },
    issues,
  }
}

/**
 * Normalizes already-trusted in-memory progress.
 * Missing or invalid timestamps are omitted, never fabricated.
 */
export function normalizeProgress(progress, missions = null) {
  const validIds = missions
    ? new Set(missions.map((mission) => mission.id))
    : null

  const ids = Array.isArray(progress?.completedMissionIds)
    ? [...new Set(progress.completedMissionIds)].filter(
        (id) =>
          typeof id === 'string' &&
          (!validIds || validIds.has(id))
      )
    : []

  const completedAt = {}

  ids.forEach((id) => {
    const timestamp = progress?.completedAt?.[id]

    if (
      typeof timestamp === 'number' &&
      Number.isFinite(timestamp) &&
      timestamp > 0
    ) {
      completedAt[id] = timestamp
    }
  })

  return {
    completedMissionIds: missions
      ? missions
          .filter((mission) => ids.includes(mission.id))
          .map((mission) => mission.id)
      : ids,
    completedAt,
    resetVersion: normalizeResetVersion(progress?.resetVersion),
    resetId: normalizeResetId(progress?.resetId),
  }
}

function compareResetIdentity(first, second) {
  const firstVersion = normalizeResetVersion(first?.resetVersion)
  const secondVersion = normalizeResetVersion(second?.resetVersion)

  if (firstVersion !== secondVersion) {
    return firstVersion > secondVersion ? 1 : -1
  }

  const firstId = normalizeResetId(first?.resetId)
  const secondId = normalizeResetId(second?.resetId)

  if (firstId === secondId) return 0

  return firstId > secondId ? 1 : -1
}

export function mergeProgress(firstProgress, secondProgress, missions = null) {
  const comparison = compareResetIdentity(firstProgress, secondProgress)

  if (comparison !== 0) {
    return normalizeProgress(
      comparison > 0 ? firstProgress : secondProgress,
      missions
    )
  }

  const first = normalizeProgress(firstProgress, missions)
  const second = normalizeProgress(secondProgress, missions)

  const completedMissionIds = new Set([
    ...first.completedMissionIds,
    ...second.completedMissionIds,
  ])

  const completedAt = {}

  first.completedMissionIds.forEach((id) => {
    if (first.completedAt[id] !== undefined) {
      completedAt[id] = first.completedAt[id]
    }
  })

  second.completedMissionIds.forEach((id) => {
    if (
      completedAt[id] === undefined &&
      second.completedAt[id] !== undefined
    ) {
      completedAt[id] = second.completedAt[id]
    }
  })

  const orderedIds = missions
    ? missions
        .filter((mission) => completedMissionIds.has(mission.id))
        .map((mission) => mission.id)
    : [...completedMissionIds]

  return {
    completedMissionIds: orderedIds,
    completedAt,
    resetVersion: first.resetVersion,
    resetId: first.resetId,
  }
}

/**
 * Reads and classifies the persisted progress.
 *
 * empty: storage has no saved progress.
 * valid: saved progress passes validation.
 * recovered: some records can be safely recovered.
 * corrupt: automatic recovery is unsafe.
 * unavailable: browser storage could not be read.
 */
export function loadProgressState(missions) {
  const initialProgress = createInitialProgress(missions)

  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) {
      return {
        progress: initialProgress,
        storageStatus: 'empty',
        issues: [],
      }
    }

    let parsed

    try {
      parsed = JSON.parse(saved)
    } catch {
      return {
        progress: initialProgress,
        storageStatus: 'corrupt',
        issues: [{ code: 'INVALID_JSON' }],
      }
    }

    const validation = validateProgress(parsed, missions)

    if (!validation.recoverable) {
      return {
        progress: initialProgress,
        storageStatus: 'corrupt',
        issues: validation.issues,
      }
    }

    const progress = mergeProgress(
      initialProgress,
      validation.progress,
      missions
    )

    return {
      progress,
      storageStatus: validation.valid ? 'valid' : 'recovered',
      issues: validation.issues,
    }
  } catch (error) {
    console.error('Could not read CyberQuest progress:', error)

    return {
      progress: initialProgress,
      storageStatus: 'unavailable',
      issues: [{ code: 'STORAGE_READ_FAILED' }],
    }
  }
}

function readStoredProgress() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return null

  try {
    const parsed = JSON.parse(saved)

    if (
      !parsed ||
      !Array.isArray(parsed.completedMissionIds)
    ) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

export function loadProgress(missions) {
  return loadProgressState(missions).progress
}

/**
 * Saves trusted progress.
 *
 * If existing storage contains recoverable corruption, its original
 * raw value is backed up before the sanitized version replaces it.
 *
 * Unrecoverable storage is never automatically overwritten.
 */
export function saveProgress(progress, missions = null) {
  try {
    const incoming = normalizeProgress(progress, missions)
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(incoming)
      )
      return true
    }

    let parsed

    try {
      parsed = JSON.parse(saved)
    } catch {
      return false
    }

    if (missions) {
      const validation = validateProgress(parsed, missions)

      if (!validation.recoverable) {
        return false
      }

      const merged = mergeProgress(
        validation.progress,
        incoming,
        missions
      )

      if (!validation.valid) {
        const existingBackup = localStorage.getItem(
          RECOVERY_BACKUP_KEY
        )

        if (existingBackup === null) {
          // Preserve the original before replacing corrupted data.
          localStorage.setItem(RECOVERY_BACKUP_KEY, saved)
        }
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(merged)
      )

      return true
    }

    if (
      !parsed ||
      !Array.isArray(parsed.completedMissionIds)
    ) {
      return false
    }

    const merged = mergeProgress(parsed, incoming)

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(merged)
    )

    return true
  } catch (error) {
    console.error('Could not save CyberQuest progress:', error)
    return false
  }
}

/**
 * Explicit user-requested reset.
 * Unlike automatic persistence, this operation is allowed to
 * replace corrupted progress because the user deliberately requested it.
 */
export function resetProgress(missions) {
  try {
    const saved = readStoredProgress()

    const current = saved
      ? normalizeProgress(saved, missions)
      : createInitialProgress(missions)

    const nextVersion = current.resetVersion + 1

    if (!Number.isSafeInteger(nextVersion)) {
      throw new Error('Progress reset version limit reached')
    }

    const resetId = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

    const resetState = createEmptyProgress(nextVersion, resetId)

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(resetState)
    )

    return {
      success: true,
      progress: resetState,
    }
  } catch (error) {
    console.error('Could not reset CyberQuest progress:', error)

    return {
      success: false,
      progress: null,
    }
  }
}

export function completeMission(progress, missionId, missions) {
  const mission = missions.find((item) => item.id === missionId)

  if (!mission) {
    return {
      progress,
      awardedXP: 0,
      alreadyCompleted: false,
      missionNotFound: true,
    }
  }

  if (progress.completedMissionIds.includes(missionId)) {
    return {
      progress,
      awardedXP: 0,
      alreadyCompleted: true,
      missionNotFound: false,
    }
  }

  const updatedProgress = {
    ...progress,
    completedMissionIds: [
      ...progress.completedMissionIds,
      missionId,
    ],
    completedAt: {
      ...progress.completedAt,
      [missionId]: Date.now(),
    },
  }

  return {
    progress: updatedProgress,
    awardedXP: mission.xpReward,
    alreadyCompleted: false,
    missionNotFound: false,
  }
}

export function getPlayerProgress(progress, missions) {
  return calculatePlayerStats(
    missions,
    progress.completedMissionIds
  )
}
