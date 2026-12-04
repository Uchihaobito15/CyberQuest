
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

import MissionDetails from '../../src/pages/MissionDetails'
import { passwordChallenge } from '../../src/missions/password'
import { phishingChallenge } from '../../src/missions/phishing'
import { logAnalysisChallenge } from '../../src/missions/logAnalysis'

const {
  mockCompleteMission,
  mockIsCompleted,
  mockPhishingIsCompleted,
  mockLogAnalysisIsCompleted,
} = vi.hoisted(() => ({
  mockCompleteMission: vi.fn(),
  mockIsCompleted: { value: false },
  mockPhishingIsCompleted: { value: false },
  mockLogAnalysisIsCompleted: { value: false },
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
        status: mockPhishingIsCompleted.value ? 'completed' : 'available',
        description: 'Test phishing description',
        objectives: ['Identify suspicious senders'],
        estimatedTime: '10–15 minutes',
        skills: ['Phishing Analysis'],
      },
      {
        id: 'log-analysis',
        title: 'Log Analysis',
        category: 'SECURITY ANALYSIS',
        difficulty: 'Hard',
        xpReward: 250,
        status: mockLogAnalysisIsCompleted.value ? 'completed' : 'available',
        description: 'Test log analysis description',
        objectives: ['Investigate suspicious activity'],
        estimatedTime: '15–20 minutes',
        skills: ['Log Analysis'],
      },
    ],
    completeMission: mockCompleteMission,
    persistenceStatus: 'saved',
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

function selectPhishingAnswers(investigation) {
  const questions = [
    ...investigation.checks,
    {
      ...investigation.classification,
      id: 'classification',
      label: 'Final Classification',
      correctOptionId: investigation.classification.correctAnswer,
    },
  ]

  questions.forEach((question) => {
    const correctOption = question.options.find(
      (option) => option.id === question.correctOptionId
    )

    expect(correctOption).toBeDefined()

    const heading = screen.getByRole('heading', {
      name: question.label,
    })

    const card = heading.closest('.rounded-xl')

    const optionText = within(card).getByText(
      correctOption.text,
      { exact: true }
    )

    fireEvent.click(optionText.closest('button'))
  })
}

function completePhishingChallenge() {
  phishingChallenge.investigations.forEach((investigation, index) => {
    selectPhishingAnswers(investigation)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    if (index < phishingChallenge.investigations.length - 1) {
      fireEvent.click(
        screen.getByRole('button', { name: 'Next Investigation' })
      )
    }
  })
}

function selectLogAnalysisAnswers() {
  logAnalysisChallenge.challenges.forEach((challenge) => {
    challenge.questions.forEach((question) => {
      const correctOption = question.options.find(
        (option) => option.id === question.correctOptionId
      )

      expect(correctOption).toBeDefined()

      const heading = screen.getByRole('heading', {
        name: question.prompt,
      })

      const card = heading.closest('.rounded-lg')

      expect(card).toBeTruthy()

      const optionText = within(card).getByText(
        correctOption.text,
        { exact: true }
      )

      fireEvent.click(optionText.closest('button'))
    })
  })
}

function completeLogAnalysisChallenge() {
  selectLogAnalysisAnswers()

  fireEvent.click(
    screen.getByRole('button', { name: 'Submit Investigation' })
  )
}

describe('MissionDetails Page', () => {
  beforeEach(() => {
    mockCompleteMission.mockReset()

    mockCompleteMission.mockImplementation((missionId) => ({
      awardedXP:
        missionId === 'phishing-detection'
          ? 150
          : missionId === 'log-analysis'
            ? 250
            : 100,
      alreadyCompleted: false,
      missionNotFound: false,
    }))

    mockIsCompleted.value = false
    mockPhishingIsCompleted.value = false
    mockLogAnalysisIsCompleted.value = false
  })

  // PASSWORD SECURITY TESTS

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

  // PHISHING DETECTION TESTS

  it('renders the actual phishing investigation challenge', () => {
    renderMission('phishing-detection')

    expect(
      screen.getByRole('heading', { name: 'Phishing Detection' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: phishingChallenge.title,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText('150 XP Reward')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Email Evidence')
    ).toBeInTheDocument()
  })

  it('renders all four questions in the first phishing investigation', () => {
    renderMission('phishing-detection')

    const investigation = phishingChallenge.investigations[0]

    investigation.checks.forEach((question) => {
      expect(
        screen.getByRole('heading', { name: question.label })
      ).toBeInTheDocument()
    })

    expect(
      screen.getByRole('heading', { name: 'Final Classification' })
    ).toBeInTheDocument()
  })

  it('does not submit a phishing investigation with unanswered questions', () => {
    renderMission('phishing-detection')

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Complete all four investigation questions before submitting.'
    )

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('awards exactly 150 XP after passing all three phishing investigations', () => {
    renderMission('phishing-detection')

    completePhishingChallenge()

    expect(
      screen.getByText('MISSION PASSED')
    ).toBeInTheDocument()

    expect(
      screen.getByText('You earned 150 XP!')
    ).toBeInTheDocument()

    expect(mockCompleteMission).toHaveBeenCalledTimes(1)

    expect(mockCompleteMission).toHaveBeenCalledWith(
      'phishing-detection'
    )
  })

  it('does not award phishing XP again for an already completed mission', () => {
    mockPhishingIsCompleted.value = true

    renderMission('phishing-detection')

    completePhishingChallenge()

    expect(
      screen.getByText('MISSION PASSED')
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'This mission was previously completed. No additional XP was awarded.'
      )
    ).toBeInTheDocument()

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  // LOG ANALYSIS TESTS

  it('renders the actual Log Analysis challenge', () => {
    renderMission('log-analysis')

    expect(
      screen.getByRole('heading', { name: 'Log Analysis' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: logAnalysisChallenge.title,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText('250 XP Reward')
    ).toBeInTheDocument()
  })

  it('does not submit Log Analysis with unanswered questions', () => {
    renderMission('log-analysis')

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Answer all six questions before submitting the investigation.'
    )

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('awards exactly 250 XP after passing all six Log Analysis questions', () => {
    renderMission('log-analysis')

    completeLogAnalysisChallenge()

    expect(
      screen.getByText('MISSION PASSED')
    ).toBeInTheDocument()

    expect(
      screen.getByText('You earned 250 XP!')
    ).toBeInTheDocument()

    expect(mockCompleteMission).toHaveBeenCalledTimes(1)

    expect(mockCompleteMission).toHaveBeenCalledWith('log-analysis')
  })

  it('does not award Log Analysis XP again for an already completed mission', () => {
    mockLogAnalysisIsCompleted.value = true

    renderMission('log-analysis')

    completeLogAnalysisChallenge()

    expect(
      screen.getByText('MISSION PASSED')
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'This mission was previously completed. No additional XP was awarded.'
      )
    ).toBeInTheDocument()

    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  // ROUTING TEST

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
