
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import IncidentReconstruction from '../../src/pages/IncidentReconstruction'
import { incidentCase } from '../../src/data/incidentCase'

const initialTimelineOrder = [
  'files',
  'email',
  'mfa',
  'failed',
  'login',
]

function renderInvestigation() {
  return render(
    <MemoryRouter>
      <IncidentReconstruction />
    </MemoryRouter>
  )
}

function continueInvestigation() {
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Continue Investigation',
    })
  )
}

function reconstructTimeline() {
  const correctOrder = [...incidentCase.timeline]
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((event) => event.id)

  // Keep one shared copy of the current order.
  // Update it after every UI move so the test mirrors the application.
  const currentOrder = [...initialTimelineOrder]

  correctOrder.forEach((eventId, targetIndex) => {
    let currentIndex = currentOrder.indexOf(eventId)

    if (currentIndex === -1) {
      throw new Error(
        `Timeline event "${eventId}" was not found in the current order.`
      )
    }

    while (currentIndex > targetIndex) {
      const eventToMove = incidentCase.timeline.find(
        (event) => event.id === currentOrder[currentIndex]
      )

      if (!eventToMove) {
        throw new Error(
          `Could not find timeline event "${currentOrder[currentIndex]}".`
        )
      }

      fireEvent.click(
        screen.getByRole('button', {
          name: `Move ${eventToMove.label} up`,
        })
      )

      // Mirror the move performed by the application.
      const previousIndex = currentIndex - 1

      ;[
        currentOrder[previousIndex],
        currentOrder[currentIndex],
      ] = [
        currentOrder[currentIndex],
        currentOrder[previousIndex],
      ]

      currentIndex -= 1
    }
  })
}

function answerInvestigationQuestions() {
  incidentCase.questions.forEach((question) => {
    fireEvent.click(
      screen.getByLabelText(
        question.options[question.correctAnswer]
      )
    )
  })
}

function answerContainmentQuestion() {
  const correctContainment =
    incidentCase.containment.options.find(
      (option) =>
        option.id === incidentCase.containment.correctAnswer
    )

  if (!correctContainment) {
    throw new Error(
      'The correct containment option was not found in incidentCase.'
    )
  }

  fireEvent.click(
    screen.getByLabelText(correctContainment.label)
  )
}

function completeInvestigation() {
  continueInvestigation()
  continueInvestigation()
  continueInvestigation()

  reconstructTimeline()
  answerInvestigationQuestions()
  answerContainmentQuestion()

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Submit Investigation',
    })
  )
}

describe('Incident Reconstruction', () => {
  it('renders the incident briefing', () => {
    renderInvestigation()

    expect(
      screen.getByRole('heading', {
        name: incidentCase.title,
      })
    ).toBeInTheDocument()
  })

  it('displays suspicious email evidence', () => {
    renderInvestigation()

    continueInvestigation()

    expect(
      screen.getByText(incidentCase.email.from)
    ).toBeInTheDocument()

    expect(
      screen.getByText(incidentCase.email.replyTo)
    ).toBeInTheDocument()

    expect(
      screen.getByText('Forensic indicators')
    ).toBeInTheDocument()
  })

  it('displays all five log events', () => {
    renderInvestigation()

    continueInvestigation()
    continueInvestigation()

    incidentCase.logs.forEach((log) => {
      expect(
        screen.getByText(log.event)
      ).toBeInTheDocument()
    })
  })

  it('requires answers before investigation submission', () => {
    renderInvestigation()

    continueInvestigation()
    continueInvestigation()
    continueInvestigation()

    expect(
      screen.getByRole('button', {
        name: 'Submit Investigation',
      })
    ).toBeDisabled()
  })

  it('generates a report after all questions and containment are answered', () => {
    renderInvestigation()

    completeInvestigation()

    expect(
      screen.getByText('Investigation completed')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: 'Analyst conclusion',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText('5/5')
    ).toBeInTheDocument()
  })

  it('allows the learner to restart the investigation', () => {
    renderInvestigation()

    completeInvestigation()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Restart Investigation',
      })
    )

    expect(
      screen.getByRole('heading', {
        name: incidentCase.title,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText('1 / 5')
    ).toBeInTheDocument()
  })
})
