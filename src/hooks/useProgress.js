
import { useState, useEffect, useCallback, useMemo } from 'react'

import { missions as missionCatalogue } from '../data/missions'

import {
  loadProgress,
  saveProgress,
  completeMission as completeMissionEngine,
  getPlayerProgress,
} from '../engine/progress'

export function useProgress() {
  const [progress, setProgress] = useState(() =>
    loadProgress(missionCatalogue)
  )

  const [persistenceStatus, setPersistenceStatus] =
    useState('saving')

  useEffect(() => {
    const saved = saveProgress(progress)

    setPersistenceStatus(saved ? 'saved' : 'error')
  }, [progress])

  const completeMission = useCallback((missionId) => {
    const result = completeMissionEngine(
      progress,
      missionId,
      missionCatalogue
    )

    if (
      !result.alreadyCompleted &&
      !result.missionNotFound
    ) {
      setProgress(result.progress)
    }

    return result
  }, [progress])

  const missions = useMemo(() => {
    return missionCatalogue.map((mission) => ({
      ...mission,
      status: progress.completedMissionIds.includes(mission.id)
        ? 'completed'
        : 'available',
    }))
  }, [progress])

  const stats = useMemo(() => {
    return getPlayerProgress(progress, missionCatalogue)
  }, [progress])

  return {
    progress,
    missions,
    stats,
    completeMission,
    persistenceStatus,
  }
}
