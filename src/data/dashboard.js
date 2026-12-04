
export const playerStats = {
  name: 'Operator',

  totalXP: 680,

  level: 4,

  currentLevelXP: 180,

  nextLevelXP: 300,

  completedMissions: 8,

  totalMissions: 12,

  dayStreak: 3,
}

export const dashboardMissions = [
  {
    id: 'password-security',
    title: 'Password Security',
    description:
      'Analyze password strength and identify common security weaknesses.',

    category: 'PASSWORD SECURITY',

    difficulty: 'Easy',

    xpReward: 100,

    status: 'completed',

    icon: 'lock',
  },

  {
    id: 'phishing-detection',
    title: 'Phishing Detection',
    description:
      'Investigate suspicious messages and identify social engineering attacks.',

    category: 'THREAT DETECTION',

    difficulty: 'Medium',

    xpReward: 150,

    status: 'available',

    icon: 'mail-warning',
  },

  {
    id: 'log-analysis',
    title: 'Log Analysis',
    description:
      'Investigate system logs and detect suspicious activity.',

    category: 'SECURITY ANALYSIS',

    difficulty: 'Hard',

    xpReward: 250,

    status: 'available',

    icon: 'file-search',
  },
]

export const recentActivity = [
  {
    id: 1,
    title: 'Password Security completed',
    description: 'Mission successfully completed',
    time: 'Recently',
    xp: '+100 XP',
  },

  {
    id: 2,
    title: 'Level 4 unlocked',
    description: 'You reached the next operator level',
    time: 'Earlier',
    xp: 'Level Up',
  },

  {
    id: 3,
    title: 'Phishing Detection discovered',
    description: 'A new mission is available',
    time: 'Earlier',
    xp: 'New Mission',
  },
]
