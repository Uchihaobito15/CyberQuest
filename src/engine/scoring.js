
export const XP_PER_LEVEL = 300

export function calculateLevel(totalXP) {
  const safeXP = Math.max(0, Number(totalXP) || 0)

  return {
    level: Math.floor(safeXP / XP_PER_LEVEL) + 1,
    currentLevelXP: safeXP % XP_PER_LEVEL,
    nextLevelXP: XP_PER_LEVEL,
    xpRemaining: XP_PER_LEVEL - (safeXP % XP_PER_LEVEL),
  }
}

export function calculateTotalXP(missions, completedMissionIds) {
  return missions.reduce((total, mission) => {
    return completedMissionIds.includes(mission.id)
      ? total + mission.xpReward
      : total
  }, 0)
}

export function calculatePlayerStats(missions, completedMissionIds) {
  const totalXP = calculateTotalXP(missions, completedMissionIds)
  const levelData = calculateLevel(totalXP)

  return {
    name: 'Operator',
    totalXP,
    ...levelData,
    completedMissions: completedMissionIds.length,
    totalMissions: missions.length,
    remainingMissions: Math.max(
      missions.length - completedMissionIds.length,
      0
    ),
  }
}
