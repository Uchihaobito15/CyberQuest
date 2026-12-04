
export const passwordChallenge = {
  title: 'Password Security Assessment',
  instructions:
    'Analyze each scenario and select the most secure answer. You need at least 3 correct answers out of 4 to pass.',

  questions: [
    {
      id: 1,
      question: 'Which password is the strongest choice?',
      options: [
        'password123',
        'Anup2005',
        'T7$mQ9!vLp2#xR',
        '123456789',
      ],
      correctAnswer: 2,
      explanation:
        'A long, randomly generated password is harder to guess. Use a password manager to create and store unique passwords.',
    },
    {
      id: 2,
      question: 'Why should you avoid reusing passwords?',
      options: [
        'It makes login slower',
        'A breach on one service can compromise other accounts',
        'It reduces internet speed',
        'It makes passwords shorter',
      ],
      correctAnswer: 1,
      explanation:
        'Credential stuffing attacks exploit reused passwords obtained from previous data breaches.',
    },
    {
      id: 3,
      question: 'What is the best way to store your passwords?',
      options: [
        'In a public spreadsheet',
        'In a text file on your desktop',
        'In a reputable password manager',
        'In a social media message',
      ],
      correctAnswer: 2,
      explanation:
        'A reputable password manager securely stores unique passwords and helps you avoid password reuse.',
    },
    {
      id: 4,
      question: 'What additional security measure protects an account even if its password is stolen?',
      options: [
        'Using the same password twice',
        'Disabling account notifications',
        'Multi-factor authentication (MFA)',
        'Sharing the password with friends',
      ],
      correctAnswer: 2,
      explanation:
        'MFA requires an additional authentication factor, making unauthorized access harder even when a password is compromised.',
    },
  ],
}
