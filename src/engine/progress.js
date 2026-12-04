
import { calculatePlayerStats } from './scoring'

export const STORAGE_KEY = 'cyberquest-progress-v1'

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
    const timestamp = Number(progress?.completedAt?.[id])

    completedAt[id] =
      Number.isFinite(timestamp) && timestamp > 0
        ? timestamp
        : Date.now()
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
    completedAt[id] = first.completedAt[id]
  })

  second.completedMissionIds.forEach((id) => {
    if (completedAt[id] === undefined) {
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
  const initialProgress = createInitialProgress(missions)

  try {
    const saved = readStoredProgress()

    if (!saved) return initialProgress

    return mergeProgress(initialProgress, saved, missions)
  } catch (error) {
    console.error('Could not load CyberQuest progress:', error)
    return initialProgress
  }
}

export function saveProgress(progress, missions = null) {
  try {
    const incoming = normalizeProgress(progress, missions)
    const saved = readStoredProgress()

    const merged = saved
      ? mergeProgress(saved, incoming, missions)
      : incoming

    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))

    return true
  } catch (error) {
    console.error('Could not save CyberQuest progress:', error)
    return false
  }
}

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
