
export const incidentCase = {
  id: 'incident-001',
  title: 'The Midnight Account Breach',
  organization: 'Northstar Technologies',
  difficulty: 'Expert',
  briefing:
    'An employee reports receiving a suspicious password-reset email. Shortly afterward, the security team detects unusual authentication activity. Reconstruct what happened and recommend containment.',

  email: {
    from: 'IT Support <support@northstar-security.co>',
    replyTo: 'recovery@external-mail.net',
    subject: 'URGENT: Your account will be suspended',
    receivedAt: '2026-12-04 21:14:08 UTC',
    body:
      'Your account has been flagged for unusual activity. Verify your identity immediately to prevent suspension.',
    url: 'http://northstar-account-verify.example/login',
    indicators: [
      {
        label: 'Lookalike sender domain',
        detail:
          'The sender domain northstar-security.co differs from the organization domain northstar-tech.com.',
      },
      {
        label: 'External reply-to address',
        detail:
          'Replies are redirected to an unrelated external mail domain.',
      },
      {
        label: 'Urgency and fear',
        detail:
          'The message pressures the employee into immediate action using an account suspension threat.',
      },
      {
        label: 'Untrusted verification URL',
        detail:
          'The URL uses an unrelated domain and unencrypted HTTP.',
      },
    ],
  },

  logs: [
    {
      id: 'log-1',
      timestamp: '2026-12-04 21:18:32 UTC',
      event: 'Successful login',
      account: 'j.smith',
      sourceIp: '203.0.113.45',
      location: 'Unknown external network',
      details: 'Authentication succeeded from a new device.',
      severity: 'high',
    },
    {
      id: 'log-2',
      timestamp: '2026-12-04 21:14:08 UTC',
      event: 'Email received',
      account: 'j.smith',
      sourceIp: '192.0.2.20',
      location: 'Corporate mail gateway',
      details: 'Suspicious password-reset email delivered.',
      severity: 'medium',
    },
    {
      id: 'log-3',
      timestamp: '2026-12-04 21:20:11 UTC',
      event: 'MFA settings changed',
      account: 'j.smith',
      sourceIp: '203.0.113.45',
      location: 'Unknown external network',
      details: 'A new authentication method was registered.',
      severity: 'critical',
    },
    {
      id: 'log-4',
      timestamp: '2026-12-04 21:16:47 UTC',
      event: 'Multiple failed logins',
      account: 'j.smith',
      sourceIp: '203.0.113.45',
      location: 'Unknown external network',
      details: 'Three failed authentication attempts occurred.',
      severity: 'high',
    },
    {
      id: 'log-5',
      timestamp: '2026-12-04 21:23:54 UTC',
      event: 'Sensitive file access',
      account: 'j.smith',
      sourceIp: '203.0.113.45',
      location: 'Unknown external network',
      details: 'An unusual download of confidential files was recorded.',
      severity: 'critical',
    },
  ],

  timeline: [
    {
      id: 'email',
      label: 'Suspicious email delivered',
      timestamp: '2026-12-04 21:14:08 UTC',
    },
    {
      id: 'failed',
      label: 'Repeated failed login attempts',
      timestamp: '2026-12-04 21:16:47 UTC',
    },
    {
      id: 'login',
      label: 'Successful login from unfamiliar network',
      timestamp: '2026-12-04 21:18:32 UTC',
    },
    {
      id: 'mfa',
      label: 'MFA settings changed',
      timestamp: '2026-12-04 21:20:11 UTC',
    },
    {
      id: 'files',
      label: 'Sensitive files accessed',
      timestamp: '2026-12-04 21:23:54 UTC',
    },
  ],

  questions: [
    {
      id: 'initial-vector',
      question: 'What is the most likely initial attack vector?',
      options: [
        'A legitimate internal password reset',
        'A phishing email designed to steal credentials',
        'A denial-of-service attack',
        'A physical device theft',
      ],
      correctAnswer: 1,
      explanation:
        'The lookalike sender domain, external reply-to address, urgency and suspicious verification URL strongly indicate credential phishing.',
    },
    {
      id: 'correlation',
      question:
        'Which evidence most strongly connects the suspicious login activity to a single incident?',
      options: [
        'All events happened on the same calendar day',
        'The same unfamiliar source IP appears in the failed login, successful login, MFA change and file access events',
        'The employee received several emails',
        'The mail gateway has a corporate IP address',
      ],
      correctAnswer: 1,
      explanation:
        'The repeated source IP 203.0.113.45 across multiple authentication and access events provides a strong correlation signal.',
    },
    {
      id: 'impact',
      question: 'Which event most clearly demonstrates potential data exposure?',
      options: [
        'The email was delivered',
        'The failed login attempts',
        'The MFA settings change',
        'The unusual sensitive file download',
      ],
      correctAnswer: 3,
      explanation:
        'The sensitive file access event indicates possible confidentiality impact and requires investigation of the downloaded data.',
    },
  ],

  containment: {
    question:
      'What should the security team prioritize immediately?',
    options: [
      {
        id: 'ignore',
        label: 'Ignore the activity until the employee confirms it.',
      },
      {
        id: 'block',
        label:
          'Contain the account: revoke active sessions, disable compromised access, reset credentials through a trusted process, and investigate the MFA change.',
      },
      {
        id: 'delete',
        label: 'Delete the suspicious email and close the incident.',
      },
      {
        id: 'shutdown',
        label: 'Shut down every company computer immediately.',
      },
    ],
    correctAnswer: 'block',
    explanation:
      'The evidence suggests possible account compromise. Contain the affected identity, revoke sessions, restore trusted authentication, preserve logs and investigate potential data exposure.',
  },
}
