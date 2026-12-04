
import { describe, it, expect } from 'vitest'

import {
  validatePhishingChallenge,
} from '../../src/engine/validator'

import {
  phishingChallenge,
} from '../../src/missions/phishing'

describe('validatePhishingChallenge', () => {
  // Generate a complete set of correct answers directly
  // from the challenge dataset.
  const createCorrectAnswers = () => {
    return Object.fromEntries(
      phishingChallenge.investigations.map(
        (investigation) => [
          investigation.id,
          {
            ...Object.fromEntries(
              investigation.checks.map((check) => [
                check.id,
                check.correctOptionId,
              ])
            ),
            classification:
              investigation.classification.correctAnswer,
          },
        ]
      )
    )
  }

  // Change selected answers while keeping valid option IDs.
  const changeAnswers = (answers, changes) => {
    const modified = structuredClone(answers)

    changes.forEach(({ investigationId, questionId }) => {
      const investigation = phishingChallenge.investigations.find(
        (item) => item.id === investigationId
      )

      const question = questionId === 'classification'
        ? investigation.classification
        : investigation.checks.find(
            (check) => check.id === questionId
          )

      const correctAnswer = questionId === 'classification'
        ? question.correctAnswer
        : question.correctOptionId

      const wrongOption = question.options.find(
        (option) => option.id !== correctAnswer
      )

      modified[investigationId][questionId] = wrongOption.id
    })

    return modified
  }

  it('awards 300 points for all correct answers', () => {
    const result = validatePhishingChallenge(
      createCorrectAnswers()
    )

    expect(result.score).toBe(300)
    expect(result.totalPoints).toBe(300)
    expect(result.percentage).toBe(100)
    expect(result.passed).toBe(true)
    expect(result.completed).toBe(true)
    expect(result.completedInvestigations).toBe(3)
  })

  it('passes with exactly 225 points', () => {
    const answers = changeAnswers(
      createCorrectAnswers(),
      [
        { investigationId: 'email-001', questionId: 'sender' },
        { investigationId: 'email-001', questionId: 'url' },
        { investigationId: 'email-001', questionId: 'socialEngineering' },
      ]
    )

    const result = validatePhishingChallenge(answers)

    expect(result.score).toBe(225)
    expect(result.percentage).toBe(75)
    expect(result.passed).toBe(true)
    expect(result.completed).toBe(true)
  })

  it('fails with 200 points', () => {
    const answers = changeAnswers(
      createCorrectAnswers(),
      [
        { investigationId: 'email-001', questionId: 'sender' },
        { investigationId: 'email-001', questionId: 'url' },
        { investigationId: 'email-001', questionId: 'socialEngineering' },
        { investigationId: 'email-001', questionId: 'classification' },
      ]
    )

    const result = validatePhishingChallenge(answers)

    expect(result.score).toBe(200)
    expect(result.passed).toBe(false)
    expect(result.completed).toBe(true)
  })

  it('fails when answers are missing', () => {
    const result = validatePhishingChallenge({})

    expect(result.score).toBe(0)
    expect(result.answeredQuestions).toBe(0)
    expect(result.completedInvestigations).toBe(0)
    expect(result.passed).toBe(false)
  })

  it('does not pass when an investigation is incomplete', () => {
    const answers = createCorrectAnswers()

    delete answers['email-003'].classification

    const result = validatePhishingChallenge(answers)

    expect(result.score).toBe(275)
    expect(result.completed).toBe(false)
    expect(result.passed).toBe(false)
    expect(result.completedInvestigations).toBe(2)
  })

  it('rejects invalid option IDs', () => {
    const answers = createCorrectAnswers()

    answers['email-001'].sender = 'invalid-option'

    const result = validatePhishingChallenge(answers)

    expect(result.score).toBe(275)
    expect(result.answeredQuestions).toBe(11)
    expect(result.passed).toBe(false)
  })

  it('handles invalid answer containers safely', () => {
    const result = validatePhishingChallenge(null)

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
    expect(result.results).toHaveLength(3)
  })

  it('returns explanations and evidence for every evidence check', () => {
    const result = validatePhishingChallenge({})

    result.results.forEach((investigation) => {
      investigation.checks.forEach((check) => {
        expect(check.explanation).toBeTruthy()
        expect(check.evidence).toBeTruthy()
        expect(check.pointsPossible).toBe(25)
      })

      expect(
        investigation.classification.explanation
      ).toBeTruthy()
    })
  })
})
