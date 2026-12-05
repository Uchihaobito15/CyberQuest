// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest'

import {
  act,
  cleanup,
  renderHook,
  waitFor,
} from '@testing-library/react'

import { useProgress } from '../../src/hooks/useProgress'
import { missions } from '../../src/data/missions'
import {
  STORAGE_KEY,
  completeMission as completeMissionEngine,
  resetProgress as resetProgressEngine,
} from '../../src/engine/progress'

const availableMission = missions.find(
  (mission) => mission.status !== 'completed'
)

const secondMission = missions.find(
  (mission) => mission.id !== availableMission.id
)

describe('useProgress', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('initializes player progress correctly', () => {
    const { result } = renderHook(() => useProgress())

    const expectedCompletedIds = missions
      .filter((mission) => mission.status === 'completed')
      .map((mission) => mission.id)

    expect(result.current.progress.completedMissionIds)
      .toEqual(expectedCompletedIds)

    expect(result.current.missions).toHaveLength(missions.length)
    expect(result.current.stats).toBeDefined()
  })

  it('completes a mission and awards the correct XP', () => {
    const { result } = renderHook(() => useProgress())

    let completion

    act(() => {
      completion = result.current.completeMission(availableMission.id)
    })

    expect(completion.awardedXP).toBe(availableMission.xpReward)
    expect(completion.alreadyCompleted).toBe(false)
    expect(completion.missionNotFound).toBe(false)

    expect(result.current.progress.completedMissionIds)
      .toContain(availableMission.id)
  })

  it('updates the mission status to completed', () => {
    const { result } = renderHook(() => useProgress())

    act(() => {
      result.current.completeMission(availableMission.id)
    })

    const completedMission = result.current.missions.find(
      (mission) => mission.id === availableMission.id
    )

    expect(completedMission.status).toBe('completed')
  })

  it('prevents duplicate XP rewards', () => {
    const { result } = renderHook(() => useProgress())

    act(() => {
      result.current.completeMission(availableMission.id)
    })

    let secondCompletion

    act(() => {
      secondCompletion = result.current.completeMission(
        availableMission.id
      )
    })

    expect(secondCompletion.awardedXP).toBe(0)
    expect(secondCompletion.alreadyCompleted).toBe(true)

    const completedCount = result.current.progress.completedMissionIds
      .filter((id) => id === availableMission.id).length

    expect(completedCount).toBe(1)
  })

  it('handles nonexistent mission IDs safely', () => {
    const { result } = renderHook(() => useProgress())

    const previousProgress = result.current.progress

    let completion

    act(() => {
      completion = result.current.completeMission('invalid-mission-id')
    })

    expect(completion.awardedXP).toBe(0)
    expect(completion.missionNotFound).toBe(true)
    expect(result.current.progress).toBe(previousProgress)
  })

  it('saves completed progress to LocalStorage', async () => {
    const { result } = renderHook(() => useProgress())

    act(() => {
      result.current.completeMission(availableMission.id)
    })

    await waitFor(() => {
      const savedProgress = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      )

      expect(savedProgress.completedMissionIds)
        .toContain(availableMission.id)
    })
  })

  it('reports successful persistence', async () => {
    const { result } = renderHook(() => useProgress())

    await waitFor(() => {
      expect(result.current.persistenceStatus).toBe('saved')
    })
  })

  it('reports failed persistence when LocalStorage throws', async () => {
    const originalSetItem = Storage.prototype.setItem

    vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (key, value) {
        if (key === STORAGE_KEY) {
          throw new Error('Quota exceeded')
        }

        return originalSetItem.call(this, key, value)
      })

    const { result } = renderHook(() => useProgress())

    await waitFor(() => {
      expect(result.current.persistenceStatus).toBe('error')
    })
  })

  it('restores saved progress after remounting', async () => {
    const { result, unmount } = renderHook(() => useProgress())

    act(() => {
      result.current.completeMission(availableMission.id)
    })

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
      expect(saved.completedMissionIds).toContain(availableMission.id)
    })

    unmount()

    const restored = renderHook(() => useProgress())

    expect(restored.result.current.progress.completedMissionIds)
      .toContain(availableMission.id)

    const restoredMission = restored.result.current.missions.find(
      (mission) => mission.id === availableMission.id
    )

    expect(restoredMission.status).toBe('completed')
  })

  it('ignores invalid and duplicate mission IDs in saved progress', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedMissionIds: [
          availableMission.id,
          'invalid-mission-id',
          availableMission.id,
        ],
        completedAt: {
          [availableMission.id]: 123456789,
        },
      })
    )

    const { result } = renderHook(() => useProgress())

    const completedIds = result.current.progress.completedMissionIds

    expect(completedIds).toContain(availableMission.id)
    expect(completedIds).not.toContain('invalid-mission-id')

    expect(
      completedIds.filter((id) => id === availableMission.id)
    ).toHaveLength(1)
  })

  it('synchronizes valid progress received from another browser tab', async () => {
    const { result } = renderHook(() => useProgress())

    const incomingResult = completeMissionEngine(
      result.current.progress,
      secondMission.id,
      missions
    )

    expect(incomingResult.missionNotFound).toBe(false)

    const incomingProgress = incomingResult.progress

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEY,
          newValue: JSON.stringify(incomingProgress),
        })
      )
    })

    await waitFor(() => {
      expect(result.current.progress.completedMissionIds)
        .toContain(secondMission.id)

      expect(result.current.storageStatus).toBe('valid')
    })
  })


  it('synchronizes a deleted progress key using the reset marker', async () => {
    const { result } = renderHook(() => useProgress())

    act(() => {
      result.current.completeMission(availableMission.id)
    })

    await waitFor(() => {
      expect(result.current.progress.completedMissionIds)
        .toContain(availableMission.id)
    })

    const reset = resetProgressEngine(missions)

    expect(reset.success).toBe(true)

    localStorage.removeItem(STORAGE_KEY)

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEY,
          oldValue: JSON.stringify({
            completedMissionIds: [availableMission.id],
          }),
          newValue: null,
        })
      )
    })

    await waitFor(() => {
      expect(result.current.progress.completedMissionIds).toEqual([])
      expect(result.current.progress.resetVersion)
        .toBe(reset.progress.resetVersion)
      expect(result.current.progress.resetId)
        .toBe(reset.progress.resetId)
    })
  })

  it('marks progress as corrupt when another tab sends malformed JSON', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const { result } = renderHook(() => useProgress())

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEY,
          newValue: '{invalid-json',
        })
      )
    })

    await waitFor(() => {
      expect(result.current.storageStatus).toBe('corrupt')
      expect(result.current.persistenceStatus).toBe('corrupt')
      expect(result.current.recoveryIssues).toEqual([
        { code: 'INVALID_STORAGE_EVENT' },
      ])
    })
  })
})
