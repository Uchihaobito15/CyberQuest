
export const missions = [
  {
    id: 'password-security',
    title: 'Password Security',
    category: 'PASSWORD SECURITY',
    difficulty: 'Easy',
    xpReward: 100,
    status: 'available',
    icon: 'lock',
    shortDescription:
      'Analyze password strength and identify common security weaknesses.',
    description:
      'Learn how weak passwords expose accounts to attackers. Investigate password strength, recognize common patterns and understand how to improve authentication security.',
    objectives: [
      'Understand password strength and complexity.',
      'Identify weak and predictable passwords.',
      'Recognize common password security mistakes.',
      'Understand the importance of secure authentication.',
    ],
    estimatedTime: '5–10 minutes',
    skills: [
      'Authentication',
      'Password Security',
      'Security Awareness',
    ],
  },

  {
    id: 'phishing-detection',
    title: 'Phishing Detection',
    category: 'THREAT DETECTION',
    difficulty: 'Medium',
    xpReward: 150,
    status: 'available',
    icon: 'mail-warning',
    shortDescription:
      'Investigate suspicious messages and identify social engineering attacks.',
    description:
      'Become a threat investigator. Examine suspicious messages, identify malicious indicators and learn how attackers manipulate users through social engineering.',
    objectives: [
      'Identify suspicious sender addresses.',
      'Recognize malicious links and attachments.',
      'Detect social engineering techniques.',
      'Distinguish legitimate messages from phishing attempts.',
    ],
    estimatedTime: '10–15 minutes',
    skills: [
      'Phishing Analysis',
      'Social Engineering',
      'Threat Detection',
    ],
  },

  {
    id: 'log-analysis',
    title: 'Log Analysis',
    category: 'SECURITY ANALYSIS',
    difficulty: 'Hard',
    xpReward: 250,
    status: 'available',
    icon: 'file-search',
    shortDescription:
      'Investigate system logs and detect suspicious activity.',
    description:
      'Step into the role of a security analyst. Examine system activity records, identify unusual patterns and investigate potential security incidents.',
    objectives: [
      'Understand basic system log structures.',
      'Identify suspicious login attempts.',
      'Recognize unusual system activity.',
      'Investigate potential security incidents.',
    ],
    estimatedTime: '15–20 minutes',
    skills: [
      'Log Analysis',
      'Incident Detection',
      'System Security',
    ],
  },
]

export const getMissionById = (id) => {
  return missions.find((mission) => mission.id === id)
}
