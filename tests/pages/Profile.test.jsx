
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import Profile from '../../src/pages/Profile'
import { useProgress } from '../../src/hooks/useProgress'

vi.mock('../../src/hooks/useProgress', () => ({
  useProgress: vi.fn(),
}))

const mockResetProgress = vi.fn()

function createProfileState(overrides = {}) {
  return {
    stats: {
      name: 'Operator',
      totalXP: 250,
      level: 1,
      completedMissions: 2,
      remainingMissions: 1,
      currentLevelXP: 250,
      nextLevelXP: 300,
      xpRemaining: 50,
    },
    persistenceStatus: 'ok',
    resetProgress: mockResetProgress,
    ...overrides,
  }
}

function renderProfile(state = createProfileState()) {
  useProgress.mockReturnValue(state)
  return render(<Profile />)
}

describe('Profile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('renders the operator profile information', () => {
    renderProfile()

    expect(screen.getByRole('heading', { name: 'My Profile' }))
      .toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Operator' }))
      .toBeInTheDocument()

    expect(screen.getByText('Cyber Explorer')).toBeInTheDocument()
    expect(screen.getByText('Level 1 Operator')).toBeInTheDocument()
  })

  it('displays the correct performance statistics', () => {
    renderProfile()

    expect(screen.getByText('Total XP')).toBeInTheDocument()
    expect(screen.getByText('250')).toBeInTheDocument()

    expect(screen.getByText('Current Level')).toBeInTheDocument()
    expect(screen.getByText('Missions Completed')).toBeInTheDocument()
    expect(screen.getByText('Missions Remaining')).toBeInTheDocument()

    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getAllByText('1')).toHaveLength(2)
  })

  it('displays the correct XP progression', () => {
    renderProfile()

    const progressBar = screen.getByRole('progressbar')

    expect(progressBar).toHaveAttribute('aria-valuenow', '83')
    expect(progressBar).toHaveAttribute('aria-valuemin', '0')
    expect(progressBar).toHaveAttribute('aria-valuemax', '100')

    expect(screen.getByText('250 / 300 XP')).toBeInTheDocument()
    expect(
      screen.getByText('50 XP remaining until your next level.')
    ).toBeInTheDocument()
  })

  it('displays zero progress for a new operator', () => {
    renderProfile(
      createProfileState({
        stats: {
          name: 'Operator',
          totalXP: 0,
          level: 1,
          completedMissions: 0,
          remainingMissions: 3,
          currentLevelXP: 0,
          nextLevelXP: 300,
          xpRemaining: 300,
        },
      })
    )

    expect(screen.getByRole('progressbar'))
      .toHaveAttribute('aria-valuenow', '0')

    expect(screen.getByText('0 / 300 XP')).toBeInTheDocument()
    expect(
      screen.getByText('300 XP remaining until your next level.')
    ).toBeInTheDocument()
  })

  it('displays the persistence warning when storage is corrupted', () => {
    renderProfile(
      createProfileState({
        persistenceStatus: 'corrupt',
      })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Progress storage needs attention'
    )
  })

  it('does not reset progress when confirmation is cancelled', () => {
    window.confirm.mockReturnValue(false)

    renderProfile()

    fireEvent.click(
      screen.getByRole('button', { name: /Reset Progress/i })
    )

    expect(window.confirm).toHaveBeenCalledTimes(1)
    expect(mockResetProgress).not.toHaveBeenCalled()
  })

  it('resets progress after confirmation', () => {
    window.confirm.mockReturnValue(true)

    renderProfile()

    fireEvent.click(
      screen.getByRole('button', { name: /Reset Progress/i })
    )

    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to reset all your CyberQuest progress? This will permanently clear your completed missions and XP.'
    )

    expect(mockResetProgress).toHaveBeenCalledTimes(1)
  })
})
