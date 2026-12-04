
// @vitest-environment jsdom

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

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

    expect(stored).toEqual(progress)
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
