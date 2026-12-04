import { describe, it, expect } from 'vitest'

import { validateLogAnalysisChallenge } from '../../src/engine/validator'
import { logAnalysisChallenge } from '../../src/missions/logAnalysis'
import {
  createInitialProgress,
  completeMission,
  getPlayerProgress,
} from '../../src/engine/progress'
import { missions } from '../../src/data/missions'

function createCorrectAnswers() {
  return Object.fromEntries(
    logAnalysisChallenge.challenges.map((challenge) => [
      challenge.id,
      Object.fromEntries(
        challenge.questions.map((question) => [
          question.id,
          question.correctOptionId,
        ])
      ),
    ])
  )
}

describe('validateLogAnalysisChallenge', () => {
  it('passes with all six correct answers', () => {
    const result = validateLogAnalysisChallenge(createCorrectAnswers())

    expect(result.score).toBe(6)
    expect(result.totalQuestions).toBe(6)
    expect(result.answeredQuestions).toBe(6)
    expect(result.percentage).toBe(100)
    expect(result.completedChallenges).toBe(3)
    expect(result.completed).toBe(true)
    expect(result.passed).toBe(true)
  })

  it('does not pass when one answer is incorrect', () => {
    const answers = createCorrectAnswers()
    answers['brute-force-detection']['attack-pattern'] = 'normal-retries'

    const result = validateLogAnalysisChallenge(answers)

    expect(result.score).toBe(5)
    expect(result.percentage).toBe(83)
    expect(result.completed).toBe(true)
    expect(result.passed).toBe(false)
    expect(result.results[1].results[0].isCorrect).toBe(false)
    expect(result.results[1].results[0].feedback).toContain('One or two retries')
  })

  it('does not pass when answers are missing', () => {
    const result = validateLogAnalysisChallenge({})

    expect(result.score).toBe(0)
    expect(result.answeredQuestions).toBe(0)
    expect(result.completedChallenges).toBe(0)
    expect(result.completed).toBe(false)
    expect(result.passed).toBe(false)
  })

  it('rejects an invalid option ID as unanswered', () => {
    const answers = createCorrectAnswers()
    answers['authentication-investigation']['suspicious-session'] = 'not-an-option'

    const result = validateLogAnalysisChallenge(answers)

    expect(result.answeredQuestions).toBe(5)
    expect(result.score).toBe(5)
    expect(result.results[0].results[0].answered).toBe(false)
    expect(result.passed).toBe(false)
  })

  it('handles invalid answer containers safely', () => {
    const result = validateLogAnalysisChallenge(null)

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
    expect(result.results).toHaveLength(3)
  })

  it('does not pass an empty challenge configuration', () => {
    const result = validateLogAnalysisChallenge({}, { challenges: [] })

    expect(result.totalQuestions).toBe(0)
    expect(result.completed).toBe(false)
    expect(result.passed).toBe(false)
  })

  it('returns explanations and evidence for every question', () => {
    const result = validateLogAnalysisChallenge({})

    result.results.forEach((caseResult) => {
      caseResult.results.forEach((questionResult) => {
        expect(questionResult.explanation).toBeTruthy()
        expect(questionResult.evidence).toBeTruthy()
        expect(questionResult.feedback).toBeTruthy()
      })
    })
  })
})

describe('Log analysis XP integration', () => {
  it('awards the existing mission reward once and updates existing player stats', () => {
    const initialProgress = createInitialProgress(missions)
    const firstCompletion = completeMission(
      initialProgress,
      'log-analysis',
      missions
    )
    const duplicateCompletion = completeMission(
      firstCompletion.progress,
      'log-analysis',
      missions
    )
    const stats = getPlayerProgress(firstCompletion.progress, missions)

    expect(firstCompletion.awardedXP).toBe(250)
    expect(firstCompletion.alreadyCompleted).toBe(false)
    expect(duplicateCompletion.awardedXP).toBe(0)
    expect(duplicateCompletion.alreadyCompleted).toBe(true)
    expect(stats.totalXP).toBe(250)
    expect(stats.completedMissions).toBe(1)
  })
})
