
// @vitest-environment jsdom

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

import {
  mergeProgress,
  resetProgress,
} from '../../src/engine/progress'

import {
  STORAGE_KEY,
  createInitialProgress,
  loadProgress,
  saveProgress,
  completeMission,
  getPlayerProgress,
} from '../../src/engine/progress'

const testMissions = [
  {
    id: 'password-security',
    title: 'Password Security',
    xpReward: 100,
    status: 'available',
  },
  {
    id: 'phishing-detection',
    title: 'Phishing Detection',
    xpReward: 150,
    status: 'available',
  },
  {
    id: 'log-analysis',
    title: 'Log Analysis',
    xpReward: 250,
    status: 'available',
  },
]

describe('Progress Engine', () => {
  beforeEach(() => {
    localStorage.clear()
  })


it('resets all completed missions and advances the reset generation', () => {
  saveProgress({
    completedMissionIds: ['password-security'],
    completedAt: {
      'password-security': 123456789,
    },
    resetVersion: 0,
    resetId: '',
  })

  const result = resetProgress(testMissions)

  expect(result.success).toBe(true)
  expect(result.progress.completedMissionIds).toEqual([])
  expect(result.progress.completedAt).toEqual({})
  expect(result.progress.resetVersion).toBe(1)
  expect(result.progress.resetId).toBeTruthy()
})



it('does not restore old completions when a newer reset wins', () => {
  const oldProgress = {
    completedMissionIds: ['password-security'],
    completedAt: { 'password-security': 123456789 },
    resetVersion: 1,
    resetId: 'old-reset',
  }

  const newReset = {
    completedMissionIds: [],
    completedAt: {},
    resetVersion: 2,
    resetId: 'new-reset',
  }

  const merged = mergeProgress(oldProgress, newReset, testMissions)

  expect(merged.completedMissionIds).toEqual([])
  expect(merged.resetVersion).toBe(2)
})

it('ignores an older reset generation', () => {
  const current = {
    completedMissionIds: ['phishing-detection'],
    completedAt: { 'phishing-detection': 123456789 },
    resetVersion: 3,
    resetId: 'current-reset',
  }

  const stale = {
    completedMissionIds: ['password-security'],
    completedAt: { 'password-security': 123456789 },
    resetVersion: 2,
    resetId: 'old-reset',
  }

  const merged = mergeProgress(current, stale, testMissions)

  expect(merged.completedMissionIds).toEqual(['phishing-detection'])
  expect(merged.resetVersion).toBe(3)
})

it('merges completions from the same reset identity', () => {
  const first = {
    completedMissionIds: ['password-security'],
    completedAt: { 'password-security': 111 },
    resetVersion: 1,
    resetId: 'same-reset',
  }

  const second = {
    completedMissionIds: ['phishing-detection'],
    completedAt: { 'phishing-detection': 222 },
    resetVersion: 1,
    resetId: 'same-reset',
  }

  const merged = mergeProgress(first, second, testMissions)

  expect(merged.completedMissionIds).toEqual([
    'password-security',
    'phishing-detection',
  ])
})

it('uses reset ID to resolve equal-generation reset conflicts', () => {
  const first = {
    completedMissionIds: ['password-security'],
    completedAt: { 'password-security': 111 },
    resetVersion: 2,
    resetId: 'reset-a',
  }

  const second = {
    completedMissionIds: [],
    completedAt: {},
    resetVersion: 2,
    resetId: 'reset-z',
  }

  const merged = mergeProgress(first, second, testMissions)

  expect(merged.completedMissionIds).toEqual([])
  expect(merged.resetId).toBe('reset-z')
})


  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('creates initial progress correctly', () => {
    const progress = createInitialProgress(testMissions)

    expect(progress.completedMissionIds).toEqual([])
    expect(progress.completedAt).toEqual({})
  })

  it('loads initial progress when LocalStorage is empty', () => {
    const progress = loadProgress(testMissions)

    expect(progress.completedMissionIds).toEqual([])
    expect(progress.completedAt).toEqual({})
  })

  it('saves progress to LocalStorage', () => {
    const progress = {
      completedMissionIds: ['password-security'],
      completedAt: {
        'password-security': 123456789,
      },
    }

    const saved = saveProgress(progress)

    expect(saved).toBe(true)

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))

    expect(stored).toEqual({
  ...progress,
  resetVersion: 0,
  resetId: '',
})
  })

  it('restores valid saved progress', () => {
    const savedProgress = {
      completedMissionIds: ['password-security'],
      completedAt: {
        'password-security': 123456789,
      },
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(savedProgress)
    )

    const progress = loadProgress(testMissions)

    expect(progress.completedMissionIds)
      .toEqual(['password-security'])

    expect(progress.completedAt['password-security'])
      .toBe(123456789)
  })

  it('ignores invalid and duplicate saved mission IDs', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedMissionIds: [
          'password-security',
          'invalid-mission',
          'password-security',
        ],
        completedAt: {},
      })
    )

    const progress = loadProgress(testMissions)

    expect(progress.completedMissionIds)
      .toEqual(['password-security'])
  })

  it('completes a mission and awards its XP', () => {
    const initialProgress = createInitialProgress(testMissions)

    const result = completeMission(
      initialProgress,
      'password-security',
      testMissions
    )

    expect(result.awardedXP).toBe(100)
    expect(result.alreadyCompleted).toBe(false)
    expect(result.missionNotFound).toBe(false)

    expect(result.progress.completedMissionIds)
      .toContain('password-security')

    expect(result.progress.completedAt['password-security'])
      .toBeGreaterThan(0)
  })

  it('prevents duplicate mission completion and XP rewards', () => {
    const initialProgress = createInitialProgress(testMissions)

    const firstResult = completeMission(
      initialProgress,
      'password-security',
      testMissions
    )

    const secondResult = completeMission(
      firstResult.progress,
      'password-security',
      testMissions
    )

    expect(secondResult.awardedXP).toBe(0)
    expect(secondResult.alreadyCompleted).toBe(true)
    expect(secondResult.missionNotFound).toBe(false)

    expect(secondResult.progress.completedMissionIds)
      .toHaveLength(1)
  })

  it('handles nonexistent missions safely', () => {
    const initialProgress = createInitialProgress(testMissions)

    const result = completeMission(
      initialProgress,
      'nonexistent-mission',
      testMissions
    )

    expect(result.awardedXP).toBe(0)
    expect(result.missionNotFound).toBe(true)
    expect(result.alreadyCompleted).toBe(false)

    expect(result.progress).toBe(initialProgress)
  })

  it('calculates player statistics from completed missions', () => {
    const progress = {
      completedMissionIds: [
        'password-security',
        'phishing-detection',
      ],
      completedAt: {},
    }

    const stats = getPlayerProgress(progress, testMissions)

    expect(stats.totalXP).toBe(250)
    expect(stats.completedMissions).toBe(2)
    expect(stats.totalMissions).toBe(3)
    expect(stats.remainingMissions).toBe(1)
    expect(stats.level).toBe(1)
  })
})
