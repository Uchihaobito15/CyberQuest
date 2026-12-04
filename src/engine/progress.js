
import { calculatePlayerStats } from './scoring'

export const STORAGE_KEY = 'cyberquest-progress-v1'

export function createInitialProgress(missions) {
  const completedMissionIds = missions
    .filter((mission) => mission.status === 'completed')
    .map((mission) => mission.id)

  const completedAt = {}

  completedMissionIds.forEach((id) => {
    completedAt[id] = Date.now()
  })

  return {
    completedMissionIds,
    completedAt,
  }
}

export function loadProgress(missions) {
  const initialProgress = createInitialProgress(missions)

  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return initialProgress

    const parsed = JSON.parse(saved)

    if (
      !parsed ||
      !Array.isArray(parsed.completedMissionIds)
    ) {
      return initialProgress
    }

    const validIds = new Set(missions.map((mission) => mission.id))

    const completedMissionIds = [
      ...new Set(
        parsed.completedMissionIds.filter((id) => validIds.has(id))
      ),
    ]

    const completedAt = {}

    completedMissionIds.forEach((id) => {
      completedAt[id] =
        Number(parsed.completedAt?.[id]) || Date.now()
    })

    return {
      completedMissionIds,
      completedAt,
    }
  } catch (error) {
    console.error('Could not load CyberQuest progress:', error)
    return initialProgress
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch (error) {
    console.error('Could not save CyberQuest progress:', error)
    return false
  }
}

export function completeMission(progress, missionId, missions) {
  const mission = missions.find(
    (item) => item.id === missionId
  )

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
