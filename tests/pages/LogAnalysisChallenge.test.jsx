import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import MissionDetails from '../../src/pages/MissionDetails'
import { logAnalysisChallenge } from '../../src/missions/logAnalysis'

const { mockCompleteMission, mockAlreadyCompleted } = vi.hoisted(() => ({
  mockCompleteMission: vi.fn(),
  mockAlreadyCompleted: { value: false },
}))

vi.mock('../../src/hooks/useProgress', () => ({
  useProgress: () => ({
    missions: [
      {
        id: 'log-analysis',
        title: 'Log Analysis',
        category: 'SECURITY ANALYSIS',
        difficulty: 'Hard',
        xpReward: 250,
        status: mockAlreadyCompleted.value ? 'completed' : 'available',
        description: 'Investigate simulated system logs.',
        objectives: [
          'Understand basic system log structures.',
          'Identify suspicious login attempts.',
        ],
        estimatedTime: '15–20 minutes',
        skills: ['Log Analysis', 'Incident Detection'],
      },
    ],
    completeMission: mockCompleteMission,
  }),
}))

function renderLogMission() {
  return render(
    <MemoryRouter initialEntries={['/missions/log-analysis']}>
      <Routes>
        <Route path="/missions/:missionId" element={<MissionDetails />} />
      </Routes>
    </MemoryRouter>
  )
}

function selectLogAnswers(correct = true) {
  logAnalysisChallenge.challenges.forEach((challenge) => {
    challenge.questions.forEach((question) => {
      const optionIndex = correct
        ? question.options.findIndex(
            (option) => option.id === question.correctOptionId
          )
        : question.options.findIndex(
            (option) => option.id !== question.correctOptionId
          )
      const card = screen.getByRole('heading', {
        name: question.prompt,
      }).closest('.rounded-lg')
      const optionButton = within(card).getByRole('button', {
        name: new RegExp(question.options[optionIndex].text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      })

      fireEvent.click(optionButton)
    })
  })
}

describe('Log Analysis Mission integration', () => {
  beforeEach(() => {
    mockCompleteMission.mockReset()
    mockCompleteMission.mockReturnValue({
      awardedXP: 250,
      alreadyCompleted: false,
      missionNotFound: false,
    })
    mockAlreadyCompleted.value = false
  })

  it('renders the log analysis challenge inside MissionDetails', () => {
    renderLogMission()

    expect(
      screen.getByRole('heading', { name: 'Log Analysis' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: logAnalysisChallenge.title })
    ).toBeInTheDocument()
    expect(screen.getByText('Authentication Log Investigation')).toBeInTheDocument()
    expect(screen.getByText('Brute-Force Detection')).toBeInTheDocument()
    expect(screen.getByText('Suspicious IP Investigation')).toBeInTheDocument()
    expect(screen.queryByText('Challenge Under Development')).not.toBeInTheDocument()
  })

  it('requires all six answers before validation', () => {
    renderLogMission()

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Answer all six questions before submitting the investigation.'
    )
    expect(mockCompleteMission).not.toHaveBeenCalled()
  })

  it('does not award XP for an incorrect investigation', () => {
    renderLogMission()
    selectLogAnswers(false)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByText('MISSION NOT PASSED')).toBeInTheDocument()
    expect(mockCompleteMission).not.toHaveBeenCalled()
    expect(screen.getAllByText('INCORRECT ANSWER').length).toBeGreaterThan(0)
  })

  it('awards exactly 250 XP after all three cases are correct', () => {
    renderLogMission()
    selectLogAnswers(true)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByText('MISSION PASSED')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('You earned 250 XP!')
    expect(mockCompleteMission).toHaveBeenCalledTimes(1)
    expect(mockCompleteMission).toHaveBeenCalledWith('log-analysis')
  })

  it('allows correcting a wrong answer and retrying', () => {
    renderLogMission()
    selectLogAnswers(false)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )
    expect(mockCompleteMission).not.toHaveBeenCalled()

    selectLogAnswers(true)
    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByText('MISSION PASSED')).toBeInTheDocument()
    expect(mockCompleteMission).toHaveBeenCalledTimes(1)
  })

  it('does not award XP again when the mission was already completed', () => {
    mockAlreadyCompleted.value = true
    renderLogMission()
    selectLogAnswers(true)

    fireEvent.click(
      screen.getByRole('button', { name: 'Submit Investigation' })
    )

    expect(screen.getByText('MISSION PASSED')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'This mission was previously completed. No additional XP was awarded.'
    )
    expect(mockCompleteMission).not.toHaveBeenCalled()
  })
})
