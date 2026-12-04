
export const achievements = [
  {
    id: 'first-step',
    title: 'First Steps',
    description: 'Complete your first cybersecurity mission.',
    icon: 'flag',
    rarity: 'Common',
    condition: ({ stats }) => stats.completedMissions >= 1,
  },
  {
    id: 'threat-hunter',
    title: 'Threat Hunter',
    description: 'Discover and investigate security threats.',
    icon: 'search',
    rarity: 'Rare',
    condition: ({ progress }) =>
      progress.completedMissionIds.includes('phishing-detection'),
  },
  {
    id: 'security-analyst',
    title: 'Security Analyst',
    description: 'Complete a security log analysis challenge.',
    icon: 'activity',
    rarity: 'Epic',
    condition: ({ progress }) =>
      progress.completedMissionIds.includes('log-analysis'),
  },
  {
    id: 'cyber-veteran',
    title: 'Cyber Veteran',
    description: 'Reach level 10 in CyberQuest.',
    icon: 'shield',
    rarity: 'Legendary',
    condition: ({ stats }) => stats.level >= 10,
  },
]
