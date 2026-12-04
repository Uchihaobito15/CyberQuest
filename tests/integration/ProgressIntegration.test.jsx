
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import {
  Link,
  MemoryRouter,
} from 'react-router-dom'

import App from '../../src/App'
import { useProgress } from '../../src/hooks/useProgress'
import { missions } from '../../src/data/missions'
import { STORAGE_KEY } from '../../src/engine/progress'

function IntegrationControls() {
  const { completeMission, stats } = useProgress()

  return (
    <section aria-label="Integration test controls">
      <nav aria-label="Test navigation">
        <Link to="/">Go to Dashboard</Link>
        <Link to="/profile">Go to Profile</Link>
        <Link to="/achievements">Go to Achievements</Link>
      </nav>

      <div>
        {missions.map((mission) => (
          <button
            key={mission.id}
            type="button"
            onClick={() => completeMission(mission.id)}
          >
            Complete {mission.title}
          </button>
        ))}
      </div>

      <output data-testid="integration-xp">
        {stats.totalXP}
      </output>
    </section>
  )
}

function renderIntegrationApp() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <App />
      <IntegrationControls />
    </MemoryRouter>
  )
}

async function completeMissionAndWait(missionId) {
  const mission = missions.find((item) => item.id === missionId)

  if (!mission) {
    throw new Error(`Unknown test mission: ${missionId}`)
  }

  fireEvent.click(
    screen.getByRole('button', {
      name: `Complete ${mission.title}`,
    })
  )

  await waitFor(() => {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    )

    expect(stored.completedMissionIds).toContain(missionId)
  })
}

function navigateTo(label) {
  fireEvent.click(
    screen.getByRole('link', { name: label })
  )
}

describe('CyberQuest Progress Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('preserves progress across Dashboard, Profile, Achievements and refresh', async () => {
    const { unmount } = renderIntegrationApp()

    expect(
      screen.getByRole('heading', { name: 'Welcome back, Operator.' })
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'No missions completed yet. Your activity will appear here.'
      )
    ).toBeInTheDocument()

    await completeMissionAndWait('password-security')

    expect(screen.getByTestId('integration-xp')).toHaveTextContent('100')

    navigateTo('Go to Profile')

    expect(
      screen.getByRole('heading', { name: 'My Profile' })
    ).toBeInTheDocument()

    expect(screen.getByText('100 / 300 XP')).toBeInTheDocument()

    navigateTo('Go to Achievements')

    expect(screen.getByText('1 / 4')).toBeInTheDocument()

    const firstSteps = screen
      .getByRole('heading', { name: 'First Steps' })
      .closest('article')

    expect(firstSteps).toHaveTextContent('Unlocked')

    await completeMissionAndWait('phishing-detection')

    expect(screen.getByTestId('integration-xp')).toHaveTextContent('250')

    await completeMissionAndWait('log-analysis')

    expect(screen.getByTestId('integration-xp')).toHaveTextContent('500')

    await waitFor(() => {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      )

      expect(stored.completedMissionIds).toHaveLength(3)
    })

    navigateTo('Go to Profile')

    expect(screen.getByText('Level 2 Operator')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Performance Statistics' })
    ).toBeInTheDocument()

    // Verify the profile's XP value without matching the test control.
    expect(
      screen.getAllByText('500')
    ).toHaveLength(2)

    navigateTo('Go to Achievements')

    expect(screen.getByText('4 / 4')).toBeInTheDocument()
    expect(screen.getAllByText('Unlocked')).toHaveLength(4)

    navigateTo('Go to Dashboard')

    expect(screen.getAllByText('Completed')).toHaveLength(3)

    unmount()

    renderIntegrationApp()

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: 'Welcome back, Operator.',
        })
      ).toBeInTheDocument()

      expect(screen.getByTestId('integration-xp')).toHaveTextContent('500')
      expect(screen.getAllByText('Completed')).toHaveLength(3)
    })

    navigateTo('Go to Profile')

    expect(screen.getByText('Level 2 Operator')).toBeInTheDocument()

    navigateTo('Go to Achievements')

    expect(screen.getByText('4 / 4')).toBeInTheDocument()
  })

  it('clears persisted progress when reset is confirmed', async () => {
    renderIntegrationApp()

    await completeMissionAndWait('password-security')

    const storedBeforeReset = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    )

    expect(storedBeforeReset.completedMissionIds)
      .toContain('password-security')

    navigateTo('Go to Profile')

    fireEvent.click(
      screen.getByRole('button', { name: /Reset Progress/i })
    )

    expect(window.confirm).toHaveBeenCalledTimes(1)

    await waitFor(() => {
      const storedAfterReset = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      )

      expect(storedAfterReset.completedMissionIds).toEqual([])
    })

    navigateTo('Go to Dashboard')

    expect(
      screen.getByText(
        'No missions completed yet. Your activity will appear here.'
      )
    ).toBeInTheDocument()

    navigateTo('Go to Achievements')

    expect(screen.getByText('0 / 4')).toBeInTheDocument()
    expect(screen.getAllByText('Locked')).toHaveLength(4)
  })
})

