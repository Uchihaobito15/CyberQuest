
export function getRecentActivity(progress, missions) {
  return Object.entries(progress.completedAt || {})
    .map(([missionId, timestamp]) => {
      const mission = missions.find(
        (item) => item.id === missionId
      )

      if (!mission) return null

      return {
        id: missionId,
        title: `${mission.title} completed`,
        description: 'Mission successfully completed',
        time: new Date(timestamp).toLocaleString(),
        xp: `+${mission.xpReward} XP`,
        timestamp,
      }
    })
    .filter(Boolean)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5)
}
