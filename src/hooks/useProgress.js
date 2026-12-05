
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
  loadProgressState,
  saveProgress,
  mergeProgress,
  validateProgress,
  resetProgress as resetProgressEngine,
  completeMission as completeMissionEngine,
  getPlayerProgress,
} from '../engine/progress'

export function useProgress() {
  const [initialState] = useState(() =>
    loadProgressState(missionCatalogue)
  )

  const [progress, setProgress] = useState(
    initialState.progress
  )

  const progressRef = useRef(progress)

  const [storageStatus, setStorageStatus] = useState(
    initialState.storageStatus
  )

  const [recoveryIssues, setRecoveryIssues] = useState(
    initialState.issues
  )

  const getInitialPersistenceStatus = () => {
    if (initialState.storageStatus === 'corrupt') {
      return 'corrupt'
    }

    if (initialState.storageStatus === 'unavailable') {
      return 'error'
    }

    if (initialState.storageStatus === 'recovered') {
      return 'recovered'
    }

    return 'saving'
  }

  const [persistenceStatus, setPersistenceStatus] = useState(
    getInitialPersistenceStatus
  )

  const updateStorageStatus = useCallback((status, issues = []) => {
    setStorageStatus(status)
    setRecoveryIssues(issues)
  }, [])

  useEffect(() => {
    progressRef.current = progress
  }, [progress])

  // Persist only when storage is trustworthy.
  useEffect(() => {
    if (
      storageStatus === 'corrupt' ||
      storageStatus === 'unavailable'
    ) {
      return
    }

    const saved = saveProgress(progress, missionCatalogue)

    if (!saved) {
      setPersistenceStatus('error')
      return
    }

    setPersistenceStatus(
      storageStatus === 'recovered' ? 'recovered' : 'saved'
    )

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
  }, [progress, storageStatus])

  // Synchronize validated changes from other browser tabs.
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== STORAGE_KEY) {
        return
      }

      // A deleted progress key must not leave this tab showing stale progress.
      // Reload through the engine so the reset marker remains authoritative.
      if (event.newValue === null) {
        const latestState = loadProgressState(missionCatalogue)

        progressRef.current = latestState.progress
        setProgress(latestState.progress)

        updateStorageStatus(
          latestState.storageStatus,
          latestState.issues
        )

        if (latestState.storageStatus === 'corrupt') {
          setPersistenceStatus('corrupt')
        } else if (latestState.storageStatus === 'unavailable') {
          setPersistenceStatus('error')
        } else if (latestState.storageStatus === 'recovered') {
          setPersistenceStatus('recovered')
        } else {
          setPersistenceStatus('saving')
        }

        return
      }

      try {
        const parsed = JSON.parse(event.newValue)

        const validation = validateProgress(
          parsed,
          missionCatalogue
        )

        if (!validation.recoverable) {
          updateStorageStatus('corrupt', validation.issues)
          setPersistenceStatus('corrupt')
          return
        }

        const synchronized = mergeProgress(
          progressRef.current,
          validation.progress,
          missionCatalogue
        )

        progressRef.current = synchronized
        setProgress(synchronized)

        if (!validation.valid) {
          updateStorageStatus('recovered', validation.issues)
          setPersistenceStatus('recovered')
        } else {
          updateStorageStatus('valid', [])
        }
      } catch (error) {
        console.error(
          'Could not synchronize CyberQuest progress:',
          error
        )

        updateStorageStatus('corrupt', [
          { code: 'INVALID_STORAGE_EVENT' },
        ])

        setPersistenceStatus('corrupt')
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [updateStorageStatus])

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

  // An explicit reset is allowed to replace corrupt storage.
  const resetProgress = useCallback(() => {
    const result = resetProgressEngine(missionCatalogue)

    if (!result.success) {
      setPersistenceStatus('error')
      return false
    }

    progressRef.current = result.progress
    setProgress(result.progress)

    updateStorageStatus('valid', [])
    setPersistenceStatus('saved')

    return true
  }, [updateStorageStatus])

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
    storageStatus,
    recoveryIssues,
  }
}
