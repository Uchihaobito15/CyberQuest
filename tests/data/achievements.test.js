import { describe, it, expect } from 'vitest'

import { achievements } from '../../src/data/achievements'
import { missions } from '../../src/data/missions'
import { calculatePlayerStats } from '../../src/engine/scoring'

function evaluateAchievements(completedMissionIds) {
  const progress = {
    completedMissionIds,
    completedAt: {},
  }

  const stats = calculatePlayerStats(
    missions,
    completedMissionIds
  )

  return achievements.map((achievement) => ({
    ...achievement,
    unlocked: achievement.condition({ progress, stats }),
  }))
}

describe('Achievement Integration', () => {
  it('unlocks First Steps after completing one mission', () => {
    const results = evaluateAchievements(['password-security'])

    const achievement = results.find(
      (item) => item.id === 'first-step'
    )

    expect(achievement.unlocked).toBe(true)
  })

  it('unlocks Threat Hunter after phishing detection', () => {
    const results = evaluateAchievements(['phishing-detection'])

    const achievement = results.find(
      (item) => item.id === 'threat-hunter'
    )

    expect(achievement.unlocked).toBe(true)
  })

  it('unlocks Security Analyst after log analysis', () => {
    const results = evaluateAchievements(['log-analysis'])

    const achievement = results.find(
      (item) => item.id === 'security-analyst'
    )

    expect(achievement.unlocked).toBe(true)
  })

  it('makes every achievement reachable through available missions', () => {
    const allMissionIds = missions.map((mission) => mission.id)

    const results = evaluateAchievements(allMissionIds)

    const lockedAchievements = results
      .filter((achievement) => !achievement.unlocked)
      .map((achievement) => achievement.title)

    expect(lockedAchievements).toEqual([])
  })
})
