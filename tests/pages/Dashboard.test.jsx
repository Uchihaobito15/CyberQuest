
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import Dashboard from '../../src/pages/Dashboard'
import { useProgress } from '../../src/hooks/useProgress'
import { missions } from '../../src/data/missions'

vi.mock('../../src/hooks/useProgress', () => ({
  useProgress: vi.fn(),
}))

function createDashboardState(
  completedMissionIds = [],
  completedAt = {},
  persistenceStatus = 'ok'
) {
  const totalXP = completedMissionIds.reduce((total, id) => {
    const mission = missions.find((item) => item.id === id)
    return total + (mission?.xpReward || 0)
  }, 0)

  const level = totalXP >= 300 ? 2 : 1
  const currentLevelXP = level === 2 ? totalXP - 300 : totalXP

  const completedMissions = completedMissionIds.length

  const progress = {
    completedMissionIds,
    completedAt,
  }

  const updatedMissions = missions.map((mission) => ({
    ...mission,
    status: completedMissionIds.includes(mission.id)
      ? 'completed'
      : 'available',
  }))

  return {
    progress,
    missions: updatedMissions,
    stats: {
      name: 'Operator',
      totalXP,
      level,
      completedMissions,
      totalMissions: missions.length,
      remainingMissions: missions.length - completedMissions,
      currentLevelXP,
      nextLevelXP: 300,
    },
    persistenceStatus,
  }
}

function renderDashboard(state) {
  useProgress.mockReturnValue(state)

  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  )
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays correct statistics when no missions are completed', () => {
    renderDashboard(createDashboardState())

    expect(
      screen.getByRole('heading', { name: 'Welcome back, Operator.' })
    ).toBeInTheDocument()

    expect(screen.getByText('Total Experience')).toBeInTheDocument()
    expect(screen.getByText('Current Level')).toBeInTheDocument()

    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('00')).toBeInTheDocument()
    expect(screen.getByText('03')).toBeInTheDocument()

    expect(
      screen.getByText(
        'No missions completed yet. Your activity will appear here.'
      )
    ).toBeInTheDocument()
  })

  it('displays correct statistics after completing one mission', () => {
    const state = createDashboardState(
      ['password-security'],
      { 'password-security': 1000 }
    )

    renderDashboard(state)

    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('Password Security completed')).toBeInTheDocument()
    expect(screen.getByText('+100 XP')).toBeInTheDocument()

    expect(screen.getAllByText('01')).toHaveLength(2)
    expect(screen.getByText('02')).toBeInTheDocument()

    expect(screen.getByText('Completed')).toBeInTheDocument()
  })

  it('displays all completed missions and correct maximum XP', () => {
    const state = createDashboardState(
      ['password-security', 'phishing-detection', 'log-analysis'],
      {
        'password-security': 1000,
        'phishing-detection': 2000,
        'log-analysis': 3000,
      }
    )

    renderDashboard(state)

    expect(screen.getByText('500')).toBeInTheDocument()
    expect(screen.getByText('02')).toBeInTheDocument()
    expect(screen.getByText('00')).toBeInTheDocument()

    expect(screen.getByText('Password Security completed')).toBeInTheDocument()
    expect(screen.getByText('Phishing Detection completed')).toBeInTheDocument()
    expect(screen.getByText('Log Analysis completed')).toBeInTheDocument()

    expect(screen.getAllByText('Completed')).toHaveLength(3)
  })

  it('displays recent activity in newest-first order', () => {
    const state = createDashboardState(
      ['password-security', 'phishing-detection', 'log-analysis'],
      {
        'password-security': 1000,
        'phishing-detection': 3000,
        'log-analysis': 2000,
      }
    )

    renderDashboard(state)

    const activities = screen
      .getAllByText(
        /^(Phishing Detection|Log Analysis|Password Security) completed$/
      )
      .map((element) => element.textContent)

    expect(activities).toEqual([
      'Phishing Detection completed',
      'Log Analysis completed',
      'Password Security completed',
    ])
  })

  it('does not display activity for unknown mission IDs', () => {
    const state = createDashboardState(
      ['password-security'],
      {
        'password-security': 1000,
        'unknown-mission': 2000,
      }
    )

    renderDashboard(state)

    expect(screen.getByText('Password Security completed')).toBeInTheDocument()
    expect(screen.queryByText('unknown-mission completed')).not.toBeInTheDocument()
  })

  it('displays a warning when progress cannot be saved', () => {
    renderDashboard(createDashboardState([], {}, 'error'))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Progress could not be saved'
    )
  })

  it('does not display a persistence warning during normal operation', () => {
    renderDashboard(createDashboardState())

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('provides navigation links to missions and achievements', () => {
    renderDashboard(createDashboardState())

    expect(
      screen.getByRole('link', { name: /View achievements/i })
    ).toHaveAttribute('href', '/achievements')

    expect(
      screen.getByRole('link', { name: /View all/i })
    ).toHaveAttribute('href', '/missions')

    expect(
      screen.getAllByRole('link', { name: /View Mission/i })
    ).toHaveLength(3)
  })
})
