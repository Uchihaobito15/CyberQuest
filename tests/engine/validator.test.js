
import { describe, it, expect } from 'vitest'

import {
  validatePasswordChallenge,
} from '../../src/engine/validator'

import {
  passwordChallenge,
} from '../../src/missions/password'

describe('validatePasswordChallenge', () => {
  const questions = passwordChallenge.questions

  it('passes with four correct answers', () => {
    const answers = {
      1: 2,
      2: 1,
      3: 2,
      4: 2,
    }

    const result = validatePasswordChallenge(
      answers,
      questions
    )

    expect(result.score).toBe(4)
    expect(result.percentage).toBe(100)
    expect(result.passed).toBe(true)
  })

  it('passes with exactly three correct answers', () => {
    const answers = {
      1: 2,
      2: 1,
      3: 2,
      4: 0,
    }

    const result = validatePasswordChallenge(
      answers,
      questions
    )

    expect(result.score).toBe(3)
    expect(result.percentage).toBe(75)
    expect(result.passed).toBe(true)
  })

  it('fails with only two correct answers', () => {
    const answers = {
      1: 2,
      2: 1,
      3: 0,
      4: 0,
    }

    const result = validatePasswordChallenge(
      answers,
      questions
    )

    expect(result.score).toBe(2)
    expect(result.percentage).toBe(50)
    expect(result.passed).toBe(false)
  })

  it('fails when no answers are correct', () => {
    const answers = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
    }

    const result = validatePasswordChallenge(
      answers,
      questions
    )

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
  })

  it('fails safely when the question array is empty', () => {
    const result = validatePasswordChallenge({}, [])

    expect(result).toEqual({
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      passed: false,
      results: [],
    })
  })

  it('handles missing answers safely', () => {
    const result = validatePasswordChallenge(
      {},
      questions
    )

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
    expect(result.results).toHaveLength(4)
  })

  it('handles invalid answer containers safely', () => {
    const result = validatePasswordChallenge(
      null,
      questions
    )

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
  })

  it('provides explanations for every question', () => {
    const result = validatePasswordChallenge(
      {},
      questions
    )

    result.results.forEach((answer) => {
      expect(answer.explanation).toBeTruthy()
    })
  })
})
