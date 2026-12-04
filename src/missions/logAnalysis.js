// Every record below is synthetic training data.
// RFC 5737 TEST-NET addresses are documentation-only placeholders.
export const logAnalysisChallenge = {
  title: 'Log Analysis Investigation',
  instructions:
    'Review each simulated authentication trail. Use timestamps, account names, source addresses and event outcomes as evidence. Complete all three cases to finish the mission.',
  totalQuestions: 6,
  challenges: [
    {
      id: 'authentication-investigation',
      title: 'Authentication Log Investigation',
      difficulty: 'Medium',
      objective:
        'Identify the login sequence that may indicate an unauthorized privileged session.',
      logLabel: 'AUTHENTICATION EVENTS',
      logs: [
        {
          timestamp: '2026-11-18 08:01:12',
          event: 'LOGIN',
          user: 's.khan',
          sourceIp: '10.20.4.18',
          status: 'SUCCESS',
          details: 'MFA verified; expected office network',
        },
        {
          timestamp: '2026-11-18 08:02:04',
          event: 'LOGIN',
          user: 'admin',
          sourceIp: '198.51.100.24',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 08:02:19',
          event: 'LOGIN',
          user: 'admin',
          sourceIp: '198.51.100.24',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 08:02:37',
          event: 'LOGIN',
          user: 'admin',
          sourceIp: '198.51.100.24',
          status: 'SUCCESS',
          details: 'Interactive session created; MFA state not recorded',
        },
        {
          timestamp: '2026-11-18 08:04:03',
          event: 'LOGOUT',
          user: 's.khan',
          sourceIp: '10.20.4.18',
          status: 'SUCCESS',
          details: 'User ended session',
        },
      ],
      questions: [
        {
          id: 'suspicious-session',
          label: 'Session identification',
          prompt: 'Which login sequence should be investigated first?',
          options: [
            {
              id: 'staff-login',
              text: 's.khan signing in from 10.20.4.18',
              feedback:
                'This event has a recorded MFA verification and matches the expected office network in this simulation.',
            },
            {
              id: 'admin-sequence',
              text: 'admin signing in from 198.51.100.24 after two failures',
              feedback:
                'Correct. The same external source failed twice and then created a successful privileged session. That sequence warrants immediate investigation.',
            },
            {
              id: 'staff-logout',
              text: 's.khan ending a session from 10.20.4.18',
              feedback:
                'A normal logout from the same expected office address is not the strongest anomaly in this evidence set.',
            },
          ],
          correctOptionId: 'admin-sequence',
          explanation:
            'The admin account has two consecutive failures followed by a success from the same documentation-range external address. A successful privileged login after failures is a high-priority event to verify.',
          evidence:
            '198.51.100.24 → admin: FAILED, FAILED, then SUCCESS within 33 seconds.',
        },
        {
          id: 'authentication-response',
          label: 'Analyst response',
          prompt: 'What is the best immediate investigative response?',
          options: [
            {
              id: 'delete-records',
              text: 'Delete the failed events because the login eventually succeeded',
              feedback:
                'Deleting evidence destroys the sequence needed to understand whether the account was compromised.',
            },
            {
              id: 'ignore-event',
              text: 'Ignore the event because a successful login proves the user is authorized',
              feedback:
                'Authentication success only proves that the system accepted the credentials; it does not prove that the person was authorized.',
            },
            {
              id: 'preserve-verify',
              text: 'Preserve the logs and verify the admin session through a trusted channel',
              feedback:
                'Correct. Preserve evidence, confirm whether the administrator initiated the session, and review session activity and MFA records under the incident process.',
            },
          ],
          correctOptionId: 'preserve-verify',
          explanation:
            'Preserve the audit trail, confirm the activity with the account owner using a trusted channel, and review session details and MFA records. Do not assume either compromise or legitimacy from one log line.',
          evidence:
            'The record shows a successful privileged login but does not identify the human operating the session.',
        },
      ],
    },
    {
      id: 'brute-force-detection',
      title: 'Brute-Force Detection',
      difficulty: 'Hard',
      objective:
        'Recognize repeated password failures against one account and choose a safe containment response.',
      logLabel: 'AUTHENTICATION FAILURE BURST',
      logs: [
        {
          timestamp: '2026-11-18 09:14:02',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:14:11',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:14:20',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:14:29',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:14:38',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:15:01',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:15:16',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:15:31',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:15:48',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 09:16:05',
          event: 'LOGIN',
          user: 'svc_backup',
          sourceIp: '203.0.113.77',
          status: 'SUCCESS',
          details: 'Authentication accepted; session review pending',
        },
        {
          timestamp: '2026-11-18 09:18:22',
          event: 'LOGIN',
          user: 'm.rao',
          sourceIp: '10.20.4.31',
          status: 'SUCCESS',
          details: 'MFA verified; expected office network',
        },
      ],
      questions: [
        {
          id: 'attack-pattern',
          label: 'Pattern recognition',
          prompt:
            'Which activity pattern best describes the svc_backup events?',
          options: [
            {
              id: 'normal-retries',
              text: 'A normal user correcting one mistyped password',
              feedback:
                'One or two retries can be ordinary, but nine failures followed by a success from the same source in about two minutes is not a routine single typo.',
            },
            {
              id: 'brute-force',
              text: 'A brute-force-style attempt against one account',
              feedback:
                'Correct. The high-frequency failures against the same account, from one source, followed by a success are consistent with a brute-force attempt and possible account compromise.',
            },
            {
              id: 'scheduled-job',
              text: 'A scheduled backup completed without authentication issues',
              feedback:
                'The service account name does not make the failures harmless. The log explicitly records repeated rejected authentication attempts.',
            },
          ],
          correctOptionId: 'brute-force',
          explanation:
            'Nine failed attempts target svc_backup from one source in a short interval, followed by a successful authentication. This is consistent with brute-force behavior and makes the later success especially important.',
          evidence:
            '203.0.113.77 generated nine FAILED events for svc_backup before a SUCCESS event.',
        },
        {
          id: 'containment-action',
          label: 'Containment decision',
          prompt: 'What should the analyst prioritize next?',
          options: [
            {
              id: 'close-alert',
              text: 'Close the alert because the service account authenticated successfully',
              feedback:
                'The successful event may indicate that the guessing attempt eventually obtained valid credentials; it should increase, not remove, concern.',
            },
            {
              id: 'erase-history',
              text: 'Clear the authentication history to prevent further noise',
              feedback:
                'Clearing logs removes incident evidence and is never a suitable response to a suspicious authentication burst.',
            },
            {
              id: 'investigate-account',
              text: 'Preserve evidence, verify the successful session and follow the account-containment procedure',
              feedback:
                'Correct. Confirm whether the success was expected, preserve the event sequence, and coordinate containment or credential rotation through the approved incident process.',
            },
          ],
          correctOptionId: 'investigate-account',
          explanation:
            'A successful login after repeated failures could mean the attacker obtained valid credentials. Verify the session, preserve evidence, and follow the organization’s containment and credential-reset process.',
          evidence:
            'The successful authentication occurs immediately after the failure burst; the log does not establish whether the session was legitimate.',
        },
      ],
    },
    {
      id: 'suspicious-ip-investigation',
      title: 'Suspicious IP Investigation',
      difficulty: 'Hard',
      objective:
        'Compare source-address activity and distinguish evidence-based conclusions from unsupported assumptions.',
      logLabel: 'SOURCE ADDRESS ACTIVITY',
      logs: [
        {
          timestamp: '2026-11-18 10:20:04',
          event: 'LOGIN',
          user: 'a.shah',
          sourceIp: '192.0.2.44',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 10:20:12',
          event: 'LOGIN',
          user: 'r.nair',
          sourceIp: '192.0.2.44',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 10:20:20',
          event: 'LOGIN',
          user: 'm.rao',
          sourceIp: '192.0.2.44',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 10:20:29',
          event: 'LOGIN',
          user: 'k.joseph',
          sourceIp: '192.0.2.44',
          status: 'FAILED',
          details: 'Invalid password',
        },
        {
          timestamp: '2026-11-18 10:20:37',
          event: 'LOGIN',
          user: 'it.support',
          sourceIp: '192.0.2.44',
          status: 'SUCCESS',
          details: 'Session created; owner verification pending',
        },
        {
          timestamp: '2026-11-18 10:21:06',
          event: 'LOGIN',
          user: 'monitoring',
          sourceIp: '10.20.0.20',
          status: 'SUCCESS',
          details: 'Internal health check',
        },
        {
          timestamp: '2026-11-18 10:21:18',
          event: 'LOGIN',
          user: 'monitoring',
          sourceIp: '10.20.0.20',
          status: 'SUCCESS',
          details: 'Internal health check',
        },
        {
          timestamp: '2026-11-18 10:22:40',
          event: 'LOGIN',
          user: 'guest',
          sourceIp: '203.0.113.54',
          status: 'FAILED',
          details: 'Single rejected attempt',
        },
      ],
      questions: [
        {
          id: 'suspicious-source',
          label: 'Source identification',
          prompt:
            'Which source IP deserves the highest investigation priority?',
          options: [
            {
              id: 'internal-monitor',
              text: '10.20.0.20',
              feedback:
                'This private address performs two successful monitoring health checks. That is consistent with the stated internal service context.',
            },
            {
              id: 'single-failure',
              text: '203.0.113.54',
              feedback:
                'A single failed guest login is weaker evidence than repeated attempts against several accounts followed by a success.',
            },
            {
              id: 'multi-account-source',
              text: '192.0.2.44',
              feedback:
                'Correct. This one source attempted several different accounts, recorded repeated failures, and then produced a successful session.',
            },
          ],
          correctOptionId: 'multi-account-source',
          explanation:
            '192.0.2.44 touched multiple user accounts in a short period, with several failures and a subsequent success. That pattern is the strongest anomaly in the supplied records.',
          evidence:
            '192.0.2.44: four failed attempts against four accounts, followed by a successful it.support login.',
        },
        {
          id: 'evidence-conclusion',
          label: 'Evidence-based conclusion',
          prompt: 'What conclusion is justified by these logs alone?',
          options: [
            {
              id: 'identify-person',
              text: 'The logs identify the exact person operating the source IP',
              feedback:
                'An IP address in an application log does not, by itself, identify a human. Attribution needs additional evidence and corroboration.',
            },
            {
              id: 'geolocate',
              text: 'The source IP proves the attacker’s physical location',
              feedback:
                'The dataset contains no reliable location evidence. IP geolocation is approximate and cannot identify a person or prove physical presence.',
            },
            {
              id: 'investigate-pattern',
              text: 'The source shows a suspicious multi-account pattern that requires verification',
              feedback:
                'Correct. The behavior is suspicious and warrants investigation, but the logs do not establish the operator’s identity, motive or physical location.',
            },
          ],
          correctOptionId: 'investigate-pattern',
          explanation:
            'The event sequence supports a conclusion about suspicious behavior, not personal attribution. Correlate with endpoint, identity-provider and network evidence before drawing stronger conclusions.',
          evidence:
            'The logs record source addresses and authentication outcomes only; they contain no verified identity or geolocation data.',
        },
      ],
    },
  ],
}
