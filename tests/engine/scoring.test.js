
import { describe, it, expect } from 'vitest'

import {
  XP_PER_LEVEL,
  calculateLevel,
  calculateTotalXP,
  calculatePlayerStats,
} from '../../src/engine/scoring'

const testMissions = [
  { id: 'password-security', xpReward: 100 },
  { id: 'phishing-detection', xpReward: 150 },
  { id: 'log-analysis', xpReward: 250 },
]

describe('Scoring Engine', () => {
  describe('calculateLevel', () => {
    it('starts at level 1 with zero XP', () => {
      const result = calculateLevel(0)

      expect(result.level).toBe(1)
      expect(result.currentLevelXP).toBe(0)
      expect(result.xpRemaining).toBe(300)
    })

    it('calculates progress within a level', () => {
      const result = calculateLevel(100)

      expect(result.level).toBe(1)
      expect(result.currentLevelXP).toBe(100)
      expect(result.xpRemaining).toBe(200)
    })

    it('moves to level 2 at exactly 300 XP', () => {
      const result = calculateLevel(300)

      expect(result.level).toBe(2)
      expect(result.currentLevelXP).toBe(0)
      expect(result.xpRemaining).toBe(300)
    })

    it('calculates higher levels correctly', () => {
      const result = calculateLevel(750)

      expect(result.level).toBe(3)
      expect(result.currentLevelXP).toBe(150)
      expect(result.xpRemaining).toBe(150)
    })

    it('handles negative XP safely', () => {
      const result = calculateLevel(-100)

      expect(result.level).toBe(1)
      expect(result.currentLevelXP).toBe(0)
    })

    it('handles invalid XP safely', () => {
      const result = calculateLevel('invalid')

      expect(result.level).toBe(1)
      expect(result.currentLevelXP).toBe(0)
    })
  })

  describe('calculateTotalXP', () => {
    it('calculates XP from completed missions', () => {
      const result = calculateTotalXP(
        testMissions,
        ['password-security', 'phishing-detection']
      )

      expect(result).toBe(250)
    })

    it('returns zero when no missions are completed', () => {
      const result = calculateTotalXP(testMissions, [])

      expect(result).toBe(0)
    })

    it('ignores unknown mission IDs', () => {
      const result = calculateTotalXP(
        testMissions,
        ['unknown-mission']
      )

      expect(result).toBe(0)
    })
  })

  describe('calculatePlayerStats', () => {
    it('calculates complete player statistics', () => {
      const result = calculatePlayerStats(
        testMissions,
        ['password-security', 'phishing-detection']
      )

      expect(result.totalXP).toBe(250)
      expect(result.level).toBe(1)
      expect(result.completedMissions).toBe(2)
      expect(result.totalMissions).toBe(3)
      expect(result.remainingMissions).toBe(1)
      expect(result.name).toBe('Operator')
    })

    it('calculates level progression from mission rewards', () => {
      const result = calculatePlayerStats(
        testMissions,
        [
          'password-security',
          'phishing-detection',
          'log-analysis',
        ]
      )

      expect(result.totalXP).toBe(500)
      expect(result.level).toBe(2)
      expect(result.currentLevelXP).toBe(200)
    })
  })

  it('uses the configured XP per level', () => {
    expect(XP_PER_LEVEL).toBe(300)
  })
})
