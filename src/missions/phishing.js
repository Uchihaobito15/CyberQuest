
export const phishingChallenge = {
  title: 'Phishing Detection Investigation',

  instructions:
    'Investigate three emails. Examine the sender, URL and social engineering indicators before making your final classification.',

  passingScore: 225,
  totalPoints: 300,

  scoring: {
    sender: 25,
    url: 25,
    socialEngineering: 25,
    classification: 25,
  },

  investigations: [
    // ==========================================
    // INVESTIGATION 01: LEGITIMATE EMAIL
    // ==========================================

    {
      id: 'email-001',
      title: 'The Library Notification',
      difficulty: 'Beginner',
      category: 'Legitimate Email',

      email: {
        senderName: 'University Library',
        senderEmail: 'notifications@library.example',
        recipient: 'student@university.example',
        subject: 'Your borrowed book is due soon',
        date: 'Today, 9:30 AM',

        body: `
Hello,

This is a friendly reminder that the book
you borrowed from the university library
is due for return in three days.

You can review your borrowing history
through your university library portal.

Thank you,
University Library Team
        `.trim(),

        linkText: 'Open Library Portal',
        url: 'https://library.example/account',
      },

      checks: [
        {
          id: 'sender',
          label: 'Sender Analysis',

          prompt:
            'What does the sender address indicate?',

          options: [
            {
              id: 'a',
              text: 'The sender uses an expected library domain.',
            },
            {
              id: 'b',
              text: 'The sender is using a suspicious impersonation domain.',
            },
            {
              id: 'c',
              text: 'The sender address is deliberately hidden.',
            },
          ],

          correctOptionId: 'a',

          explanation:
            'The sender uses notifications@library.example, which matches the expected library domain in this scenario. Sender addresses should still be verified independently when possible.',

          evidence:
            'notifications@library.example',
        },

        {
          id: 'url',
          label: 'URL Analysis',

          prompt:
            'How should you evaluate the provided link?',

          options: [
            {
              id: 'a',
              text: 'It points to an unrelated external domain.',
            },
            {
              id: 'b',
              text: 'It uses the expected library domain.',
            },
            {
              id: 'c',
              text: 'It contains an obvious URL shortener.',
            },
          ],

          correctOptionId: 'b',

          explanation:
            'The destination uses library.example, matching the expected organization domain. A matching domain is useful evidence, although it does not independently prove a website is safe.',

          evidence:
            'https://library.example/account',
        },

        {
          id: 'socialEngineering',
          label: 'Social Engineering Analysis',

          prompt:
            'Which psychological manipulation technique is present?',

          options: [
            {
              id: 'a',
              text: 'Threatening the recipient with immediate account suspension.',
            },
            {
              id: 'b',
              text: 'Creating artificial financial pressure.',
            },
            {
              id: 'c',
              text: 'No obvious manipulation or coercive pressure.',
            },
          ],

          correctOptionId: 'c',

          explanation:
            'The email provides a routine reminder without threats, unusual urgency or demands for sensitive information.',

          evidence:
            'A neutral reminder with a three-day return period.',
        },
      ],

      classification: {
        prompt:
          'What is your final classification of this email?',

        options: [
          {
            id: 'legitimate',
            text: 'Legitimate Email',
          },
          {
            id: 'phishing',
            text: 'Phishing Attempt',
          },
        ],

        correctAnswer: 'legitimate',

        explanation:
          'The sender, destination domain and message context are consistent with a legitimate library notification in this simulated environment.',
      },
    },

    // ==========================================
    // INVESTIGATION 02: OBVIOUS PHISHING
    // ==========================================

    {
      id: 'email-002',
      title: 'The Suspended Account',
      difficulty: 'Beginner',
      category: 'Obvious Phishing',

      email: {
        senderName: 'Account Security',
        senderEmail: 'security-alert@random-mail.example',
        recipient: 'student@university.example',
        subject: 'URGENT! Your account will be deleted!',
        date: 'Today, 11:45 AM',

        body: `
Dear User,

We detected suspicious activity on your account.

Your account will be permanently deleted
within 2 hours unless you verify your identity
immediately.

Failure to respond will result in permanent
loss of your account and all stored information.

Click the link below to restore access.

Security Department
        `.trim(),

        linkText: 'VERIFY YOUR ACCOUNT NOW',
        url: 'http://account-security.random-mail.example/verify',
      },

      checks: [
        {
          id: 'sender',
          label: 'Sender Analysis',

          prompt:
            'What is suspicious about the sender address?',

          options: [
            {
              id: 'a',
              text: 'It uses the organization’s expected domain.',
            },
            {
              id: 'b',
              text: 'It uses an unrelated random-mail domain.',
            },
            {
              id: 'c',
              text: 'It belongs to a verified internal security department.',
            },
          ],

          correctOptionId: 'b',

          explanation:
            'The sender uses random-mail.example rather than an independently verified organizational domain. The display name Account Security can easily be fabricated.',

          evidence:
            'security-alert@random-mail.example',
        },

        {
          id: 'url',
          label: 'URL Analysis',

          prompt:
            'Which URL indicator should concern you?',

          options: [
            {
              id: 'a',
              text: 'The URL uses HTTPS and an independently verified domain.',
            },
            {
              id: 'b',
              text: 'The URL belongs to the official organization.',
            },
            {
              id: 'c',
              text: 'The destination uses an unrelated domain and HTTP.',
            },
          ],

          correctOptionId: 'c',

          explanation:
            'The destination uses an unrelated domain and unencrypted HTTP. The account-security wording does not establish that the destination is trustworthy.',

          evidence:
            'http://account-security.random-mail.example/verify',
        },

        {
          id: 'socialEngineering',
          label: 'Social Engineering Analysis',

          prompt:
            'Which psychological techniques are being used?',

          options: [
            {
              id: 'a',
              text: 'Urgency, fear and threats of account deletion.',
            },
            {
              id: 'b',
              text: 'A neutral informational notification.',
            },
            {
              id: 'c',
              text: 'A routine reminder without pressure.',
            },
          ],

          correctOptionId: 'a',

          explanation:
            'The attacker creates artificial urgency and fear by threatening permanent account deletion within two hours.',

          evidence:
            'Your account will be permanently deleted within 2 hours.',
        },
      ],

      classification: {
        prompt:
          'What is your final classification of this email?',

        options: [
          {
            id: 'legitimate',
            text: 'Legitimate Email',
          },
          {
            id: 'phishing',
            text: 'Phishing Attempt',
          },
        ],

        correctAnswer: 'phishing',

        explanation:
          'The unrelated sender domain, suspicious destination and threatening language collectively indicate a phishing attempt.',
      },
    },

    // ==========================================
    // INVESTIGATION 03: SOPHISTICATED PHISHING
    // ==========================================

    {
      id: 'email-003',
      title: 'The Executive Payment Request',
      difficulty: 'Intermediate',
      category: 'Advanced Phishing',

      email: {
        senderName: 'Finance Department',
        senderEmail: 'finance@paypaI.example',
        recipient: 'accounts@university.example',
        subject: 'Updated vendor payment instructions',
        date: 'Today, 2:15 PM',

        body: `
Hello Accounts Team,

We are updating our vendor payment procedures
following an internal finance review.

Please review the updated payment instructions
using the document portal below.

The transfer is scheduled for processing today.
Kindly complete the verification before the
finance approval window closes.

Please treat this request as confidential
until the transaction has been approved.

Regards,
Finance Department
        `.trim(),

        linkText: 'Review Updated Payment Instructions',
        url: 'https://paypaI.example/vendor/verification',
      },

      checks: [
        {
          id: 'sender',
          label: 'Sender Analysis',

          prompt:
            'What is the potential sender-domain deception?',

          options: [
            {
              id: 'a',
              text: 'The sender uses an independently verified finance domain.',
            },
            {
              id: 'b',
              text: 'The domain contains a subtle character substitution.',
            },
            {
              id: 'c',
              text: 'The sender uses an official university address.',
            },
          ],

          correctOptionId: 'b',

          explanation:
            'The domain paypaI.example uses a capital letter I in place of the lowercase letter l in the familiar PayPal spelling. This is a visual impersonation technique.',

          evidence:
            'finance@paypaI.example — capital I instead of lowercase l.',
        },

        {
          id: 'url',
          label: 'URL Analysis',

          prompt:
            'What makes the destination URL suspicious?',

          options: [
            {
              id: 'a',
              text: 'The domain visually imitates a familiar payment brand.',
            },
            {
              id: 'b',
              text: 'The URL belongs to an independently verified official domain.',
            },
            {
              id: 'c',
              text: 'The URL is a university-controlled payment portal.',
            },
          ],

          correctOptionId: 'a',

          explanation:
            'The destination uses paypaI.example, containing the same deceptive character substitution as the sender. HTTPS does not establish that a domain is legitimate.',

          evidence:
            'https://paypaI.example/vendor/verification',
        },

        {
          id: 'socialEngineering',
          label: 'Social Engineering Analysis',

          prompt:
            'Which manipulation techniques are being used?',

          options: [
            {
              id: 'a',
              text: 'Only routine informational communication.',
            },
            {
              id: 'b',
              text: 'Authority, financial urgency and secrecy.',
            },
            {
              id: 'c',
              text: 'A friendly reminder without pressure.',
            },
          ],

          correctOptionId: 'b',

          explanation:
            'The message impersonates a finance department, pressures the recipient with a same-day payment deadline and requests confidentiality. These are common business email compromise indicators.',

          evidence:
            'Transfer scheduled today. Treat this request as confidential.',
        },
      ],

      classification: {
        prompt:
          'What is your final classification of this email?',

        options: [
          {
            id: 'legitimate',
            text: 'Legitimate Email',
          },
          {
            id: 'phishing',
            text: 'Phishing Attempt',
          },
        ],

        correctAnswer: 'phishing',

        explanation:
          'This simulated email combines a lookalike sender domain, a deceptive destination and financial social engineering. The combination strongly indicates phishing.',
      },
    },
  ],
}
