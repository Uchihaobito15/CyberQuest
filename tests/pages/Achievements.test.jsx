
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import Achievements from '../../src/pages/Achievements'
import { useProgress } from '../../src/hooks/useProgress'
import { achievements } from '../../src/data/achievements'

vi.mock('../../src/hooks/useProgress', () => ({
  useProgress: vi.fn(),
}))

function createAchievementState(
  completedMissionIds = [],
  level = 1,
  persistenceStatus = 'ok'
) {
  return {
    progress: {
      completedMissionIds,
      completedAt: {},
    },
    stats: {
      name: 'Operator',
      totalXP: 0,
      level,
      completedMissions: completedMissionIds.length,
      totalMissions: 3,
      remainingMissions: 3 - completedMissionIds.length,
      currentLevelXP: 0,
      nextLevelXP: 300,
      xpRemaining: 300,
    },
    persistenceStatus,
  }
}

function renderAchievements(state = createAchievementState()) {
  useProgress.mockReturnValue(state)
  return render(<Achievements />)
}

describe('Achievements', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all four achievement cards', () => {
    renderAchievements()

    expect(
      screen.getByRole('heading', { name: 'Achievements' })
    ).toBeInTheDocument()

    expect(screen.getByText('First Steps')).toBeInTheDocument()
    expect(screen.getByText('Threat Hunter')).toBeInTheDocument()
    expect(screen.getByText('Security Analyst')).toBeInTheDocument()
    expect(screen.getByText('Cyber Veteran')).toBeInTheDocument()

    expect(achievements).toHaveLength(4)
  })

  it('shows all achievements as locked for a new player', () => {
    renderAchievements()

    expect(screen.getByText('0 / 4')).toBeInTheDocument()
    expect(screen.getAllByText('Locked')).toHaveLength(4)
    expect(screen.queryByText('Unlocked')).not.toBeInTheDocument()
  })

  it('unlocks First Steps after completing the first mission', () => {
    renderAchievements(
      createAchievementState(['password-security'])
    )

    expect(screen.getByText('1 / 4')).toBeInTheDocument()

    const firstSteps = screen
      .getByRole('heading', { name: 'First Steps' })
      .closest('article')

    expect(firstSteps).toHaveTextContent('Unlocked')

    expect(screen.getAllByText('Locked')).toHaveLength(3)
  })

  it('unlocks Threat Hunter after completing phishing detection', () => {
    renderAchievements(
      createAchievementState(['phishing-detection'])
    )

    expect(screen.getByText('2 / 4')).toBeInTheDocument()

    const threatHunter = screen
      .getByRole('heading', { name: 'Threat Hunter' })
      .closest('article')

    const firstSteps = screen
      .getByRole('heading', { name: 'First Steps' })
      .closest('article')

    expect(threatHunter).toHaveTextContent('Unlocked')
    expect(firstSteps).toHaveTextContent('Unlocked')

    expect(screen.getAllByText('Locked')).toHaveLength(2)
  })

  it('unlocks Security Analyst after completing log analysis', () => {
    renderAchievements(
      createAchievementState(['log-analysis'])
    )

    expect(screen.getByText('2 / 4')).toBeInTheDocument()

    const securityAnalyst = screen
      .getByRole('heading', { name: 'Security Analyst' })
      .closest('article')

    expect(securityAnalyst).toHaveTextContent('Unlocked')
  })

  it('keeps Cyber Veteran locked at Level 1', () => {
    renderAchievements(
      createAchievementState(
        ['password-security', 'phishing-detection'],
        1
      )
    )

    const cyberVeteran = screen
      .getByRole('heading', { name: 'Cyber Veteran' })
      .closest('article')

    expect(cyberVeteran).toHaveTextContent('Locked')
  })

  it('unlocks Cyber Veteran when the player reaches Level 2', () => {
    renderAchievements(
      createAchievementState(
        ['password-security', 'phishing-detection', 'log-analysis'],
        2
      )
    )

    const cyberVeteran = screen
      .getByRole('heading', { name: 'Cyber Veteran' })
      .closest('article')

    expect(cyberVeteran).toHaveTextContent('Unlocked')
  })

  it('unlocks all achievements when all conditions are satisfied', () => {
    renderAchievements(
      createAchievementState(
        ['password-security', 'phishing-detection', 'log-analysis'],
        2
      )
    )

    expect(screen.getByText('4 / 4')).toBeInTheDocument()
    expect(screen.getAllByText('Unlocked')).toHaveLength(4)
    expect(screen.queryByText('Locked')).not.toBeInTheDocument()
  })

  it('displays a persistence warning when progress storage is corrupted', () => {
    renderAchievements(
      createAchievementState([], 1, 'corrupt')
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Progress storage needs attention'
    )
  })
})
