
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

import MissionDetails from '../../src/pages/MissionDetails'
import { passwordChallenge } from '../../src/missions/password'

const { mockCompleteMission, mockIsCompleted } = vi.hoisted(() => ({
  mockCompleteMission: vi.fn(),
  mockIsCompleted: { value: false },
}))

vi.mock('../../src/hooks/useProgress', () => ({
  useProgress: () => ({
    missions: [
      {
        id: 'password-security',
        title: 'Password Security',
        category: 'PASSWORD SECURITY',
        difficulty: 'Easy',
        xpReward: 100,
        status: mockIsCompleted.value ? 'completed' : 'available',
        description: 'Test mission description',
        objectives: ['Objective one', 'Objective two'],
        estimatedTime: '5–10 minutes',
        skills: ['Authentication', 'Password Security'],
      },
      {
        id: 'phishing-detection',
        title: 'Phishing Detection',
        category: 'THREAT DETECTION',
        difficulty: 'Medium',
        xpReward: 150,
        status: 'available',
        description: 'Test phishing description',
        objectives: ['Identify suspicious senders'],
        estimatedTime: '10–15 minutes',
        skills: ['Phishing Analysis'],
      },
    ],
    completeMission: mockCompleteMission,
  }),
}))

function LocationDisplay() {
  const location = useLocation()
  return <p data-testid="current-location">{location.pathname}</p>
}

function renderMission(missionId = 'password-security') {
  return render(
    <MemoryRouter initialEntries={[`/missions/${missionId}`]}>
      <Routes>
        <Route path="/missions" element={<p>Missions Catalogue</p>} />
        <Route path="/missions/:missionId" element={<MissionDetails />} />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>
  )
}

function selectAnswers(correct = true) {
  passwordChallenge.questions.forEach((question) => {
    const answerIndex = correct
      ? question.correctAnswer
      : (question.correctAnswer + 1) % question.options.length

    const card = screen.getByRole('heading', {
      name: question.question,
    }).parentElement

    const option = within(card).getByText(
      question.options[answerIndex],
      { exact: true }
    )

    fireEvent.click(option.closest('button'))
  })
}

describe('MissionDetails Page', () => {
  beforeEach(() => {
    mockCompleteMission.mockReset()
    mockCompleteMission.mockReturnValue({
      awardedXP: 100,
      alreadyCompleted: false,
      missionNotFound: false,
    })

    mockIsCompleted.value = false
  })

  it('renders the Password Security mission', () => {
    renderMission()

    expect(
      screen.getByRole('heading', { name: 'Password Security' })
    ).toBeInTheDocument()

    expect(
      screen.getByText('100 XP Reward')
    ).toBeInTheDocument()
  })

  it('renders all four challenge questions', () => {
    renderMission()

    passwordChallenge.questions.forEach((question) => {
      expect(
        screen.getByRole('heading', { name: question.question })
      ).toBeInTheDocument()
    })
  })

  it('does not submit when questions are unanswered', () => {
    renderMission()

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Assessment' })
    )

    expect(
      screen.getByRole('status')
    ).toHaveTextContent(
      'Please answer all questions before submitting.'
    )

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('does not award XP after a failed assessment', () => {
    renderMission()

    selectAnswers(false)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Assessment' })
    )

    expect(
      screen.getByText('Assessment failed. Review and try again.')
    ).toBeInTheDocument()

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('awards exactly 100 XP after a passing assessment', () => {
    renderMission()

    selectAnswers(true)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Assessment' })
    )

    expect(mockCompleteMission).toHaveBeenCalledTimes(1)
    expect(mockCompleteMission).toHaveBeenCalledWith('password-security')

    expect(
      screen.getByRole('status')
    ).toHaveTextContent('Assessment passed! You earned 100 XP.')
  })

  it('locks answer options after passing', () => {
    renderMission()

    selectAnswers(true)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Assessment' })
    )

    passwordChallenge.questions.forEach((question) => {
      const card = screen.getByRole('heading', {
        name: question.question,
      }).parentElement

      within(card).getAllByRole('button').forEach((button) => {
        expect(button).toBeDisabled()
      })
    })
  })

  it('does not award XP again for an already completed mission', () => {
    mockIsCompleted.value = true

    renderMission()

    selectAnswers(true)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Assessment' })
    )

    expect(mockCompleteMission).not.toHaveBeenCalled()

    expect(
      screen.getByRole('status')
    ).toHaveTextContent(
      'Assessment passed! Your previous XP reward has already been recorded.'
    )
  })

  it('shows the development notice for other missions', () => {
    renderMission('phishing-detection')

    expect(
      screen.getByText('Challenge Under Development')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Validation Pending')
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Submit Assessment' })
    ).not.toBeInTheDocument()

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('redirects an unknown mission ID to the missions catalogue', () => {
    renderMission('unknown-mission')

    expect(
      screen.getByText('Missions Catalogue')
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('current-location')
    ).toHaveTextContent('/missions')
  })
})
