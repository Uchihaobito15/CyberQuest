
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react'

import { missions as missionCatalogue } from '../data/missions'

import {
  STORAGE_KEY,
  loadProgress,
  saveProgress,
  mergeProgress,
  normalizeProgress,
  resetProgress as resetProgressEngine,
  completeMission as completeMissionEngine,
  getPlayerProgress,
} from '../engine/progress'

export function useProgress() {
  const [progress, setProgress] = useState(() =>
    loadProgress(missionCatalogue)
  )

  const progressRef = useRef(progress)

  const [persistenceStatus, setPersistenceStatus] =
    useState('saving')

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  useEffect(() => {
    const saved = saveProgress(progress, missionCatalogue)

    setPersistenceStatus(saved ? 'saved' : 'error')

    if (!saved) return

    const persisted = loadProgress(missionCatalogue)

    const merged = mergeProgress(
      progress,
      persisted,
      missionCatalogue
    )

    if (JSON.stringify(merged) !== JSON.stringify(progress)) {
      progressRef.current = merged
      setProgress(merged)
    }
  }, [progress])

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return

      try {
        const parsed = JSON.parse(event.newValue)

        if (
          !parsed ||
          !Array.isArray(parsed.completedMissionIds)
        ) {
          return
        }

        const incoming = normalizeProgress(
          parsed,
          missionCatalogue
        )

        const synchronized = mergeProgress(
          progressRef.current,
          incoming,
          missionCatalogue
        )

        progressRef.current = synchronized
        setProgress(synchronized)
      } catch (error) {
        console.error(
          'Could not synchronize CyberQuest progress:',
          error
        )
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const completeMission = useCallback((missionId) => {
    const result = completeMissionEngine(
      progressRef.current,
      missionId,
      missionCatalogue
    )

    if (
      !result.alreadyCompleted &&
      !result.missionNotFound
    ) {
      progressRef.current = result.progress
      setProgress(result.progress)
    }

    return result
  }, [])

  const resetProgress = useCallback(() => {
    const result = resetProgressEngine(missionCatalogue)

    if (!result.success) {
      setPersistenceStatus('error')
      return false
    }

    progressRef.current = result.progress
    setProgress(result.progress)
    setPersistenceStatus('saved')

    return true
  }, [])

  const missions = useMemo(
    () =>
      missionCatalogue.map((mission) => ({
        ...mission,
        status: progress.completedMissionIds.includes(mission.id)
          ? 'completed'
          : 'available',
      })),
    [progress]
  )

  const stats = useMemo(
    () => getPlayerProgress(progress, missionCatalogue),
    [progress]
  )

  return {
    progress,
    missions,
    stats,
    completeMission,
    resetProgress,
    persistenceStatus,
  }
}
