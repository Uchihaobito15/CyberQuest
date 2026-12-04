
import { phishingChallenge } from '../missions/phishing.js'

export function validatePasswordChallenge(answers = {}, questions = []) {
  // Safely normalize incoming data.
  const validQuestions = Array.isArray(questions)
    ? questions
    : []

  const validAnswers =
    answers &&
    typeof answers === 'object' &&
    !Array.isArray(answers)
      ? answers
      : {}

  const totalQuestions = validQuestions.length

  // Prevent division by zero and accidental passing
  // when no questions are provided.
  if (totalQuestions === 0) {
    return {
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      passed: false,
      results: [],
    }
  }

  // Validate every answer.
  const results = validQuestions.map((question) => {
    const selectedAnswer = question
      ? validAnswers[question.id]
      : undefined

    const isCorrect = Boolean(
      question &&
      selectedAnswer !== undefined &&
      selectedAnswer === question.correctAnswer
    )

    return {
      questionId: question?.id ?? null,
      selectedAnswer:
        selectedAnswer === undefined
          ? null
          : selectedAnswer,
      correctAnswer: question?.correctAnswer ?? null,
      isCorrect,
      explanation: question?.explanation ?? '',
    }
  })

  // Calculate the final score.
  const score = results.filter(
    (result) => result.isCorrect
  ).length

  // Require at least 75% correct answers.
  const passingScore = Math.ceil(
    totalQuestions * 0.75
  )

  const percentage = Math.round(
    (score / totalQuestions) * 100
  )

  return {
    score,
    totalQuestions,
    percentage,
    passed: score >= passingScore,
    results,
  }
}

// Safely normalize submitted phishing answers.
function normalizeAnswers(answers) {
  return (
    answers &&
    typeof answers === 'object' &&
    !Array.isArray(answers)
  )
    ? answers
    : {}
}

// Validate one evidence question.
function validatePhishingQuestion(
  question,
  selectedAnswer,
  points
) {
  const validOption = question.options?.some(
    (option) => option.id === selectedAnswer
  )

  const answered = Boolean(validOption)

  const isCorrect = Boolean(
    answered &&
    selectedAnswer === question.correctOptionId
  )

  return {
    questionId: question.id,
    label: question.label,
    selectedAnswer: answered ? selectedAnswer : null,
    correctAnswer: question.correctOptionId,
    answered,
    isCorrect,
    pointsEarned: isCorrect ? points : 0,
    pointsPossible: points,
    explanation: question.explanation,
    evidence: question.evidence,
  }
}

// Validate the final email classification.
function validateClassification(
  classification,
  selectedAnswer,
  points
) {
  const validOption = classification.options?.some(
    (option) => option.id === selectedAnswer
  )

  const answered = Boolean(validOption)

  const isCorrect = Boolean(
    answered &&
    selectedAnswer === classification.correctAnswer
  )

  return {
    questionId: 'classification',
    selectedAnswer: answered ? selectedAnswer : null,
    correctAnswer: classification.correctAnswer,
    answered,
    isCorrect,
    pointsEarned: isCorrect ? points : 0,
    pointsPossible: points,
    explanation: classification.explanation,
  }
}

// Main phishing challenge validator.
export function validatePhishingChallenge(answers = {}) {
  const validAnswers = normalizeAnswers(answers)

  const challenge = phishingChallenge
  const scoring = challenge.scoring

  let totalScore = 0
  let answeredQuestions = 0
  let completedInvestigations = 0

  const investigationResults = challenge.investigations.map(
    (investigation) => {
      const investigationAnswers = normalizeAnswers(
        validAnswers[investigation.id]
      )

      // Validate sender, URL and social engineering.
      const checkResults = investigation.checks.map(
        (question) => {
          const result = validatePhishingQuestion(
            question,
            investigationAnswers[question.id],
            scoring[question.id]
          )

          totalScore += result.pointsEarned

          if (result.answered) {
            answeredQuestions += 1
          }

          return result
        }
      )

      // Validate the final classification.
      const classificationResult = validateClassification(
        investigation.classification,
        investigationAnswers.classification,
        scoring.classification
      )

      totalScore += classificationResult.pointsEarned

      if (classificationResult.answered) {
        answeredQuestions += 1
      }

      // An investigation is complete when all four
      // answers contain valid option IDs.
      const completed = (
        checkResults.every((result) => result.answered) &&
        classificationResult.answered
      )

      if (completed) {
        completedInvestigations += 1
      }

      return {
        investigationId: investigation.id,
        title: investigation.title,
        difficulty: investigation.difficulty,
        completed,
        score: (
          checkResults.reduce(
            (sum, result) => sum + result.pointsEarned,
            classificationResult.pointsEarned
          )
        ),
        totalPoints: (
          checkResults.reduce(
            (sum, result) => sum + result.pointsPossible,
            classificationResult.pointsPossible
          )
        ),
        checks: checkResults,
        classification: classificationResult,
      }
    }
  )

  const totalQuestions = (
    challenge.investigations.length * 4
  )

  const percentage = challenge.totalPoints > 0
    ? Math.round(
        (totalScore / challenge.totalPoints) * 100
      )
    : 0

  const allInvestigationsCompleted = (
    completedInvestigations === challenge.investigations.length
  )

  return {
    score: totalScore,
    totalPoints: challenge.totalPoints,
    totalQuestions,
    answeredQuestions,
    completedInvestigations,
    totalInvestigations: challenge.investigations.length,
    percentage,
    passingScore: challenge.passingScore,
    completed: allInvestigationsCompleted,
    passed: (
      allInvestigationsCompleted &&
      totalScore >= challenge.passingScore
    ),
    results: investigationResults,
  }
}
