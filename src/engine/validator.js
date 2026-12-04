
import { phishingChallenge } from '../missions/phishing.js'
import { logAnalysisChallenge } from '../missions/logAnalysis.js'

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

// Log-analysis mission: all questions in all three cases must be correct.
// Answers are grouped as answers[challengeId][questionId] = optionId.
export function validateLogAnalysisChallenge(
  answers = {},
  challenge = logAnalysisChallenge
) {
  const validAnswers = normalizeAnswers(answers)
  const validChallenges = Array.isArray(challenge?.challenges)
    ? challenge.challenges
    : []

  const results = validChallenges.map((caseFile) => {
    const caseAnswers = normalizeAnswers(validAnswers[caseFile.id])
    const questions = Array.isArray(caseFile.questions)
      ? caseFile.questions
      : []

    const questionResults = questions.map((question) => {
      const options = Array.isArray(question.options)
        ? question.options
        : []
      const selectedAnswer = caseAnswers[question.id]
      const selectedOption = options.find(
        (option) => option.id === selectedAnswer
      )
      const answered = Boolean(selectedOption)
      const isCorrect = Boolean(
        answered && selectedAnswer === question.correctOptionId
      )

      return {
        questionId: question.id,
        label: question.label,
        selectedAnswer: answered ? selectedAnswer : null,
        correctAnswer: question.correctOptionId ?? null,
        answered,
        isCorrect,
        explanation: question.explanation || '',
        evidence: question.evidence || '',
        feedback: answered
          ? (selectedOption.feedback || question.explanation || '')
          : 'Select an answer to complete this question.',
      }
    })

    const score = questionResults.filter((item) => item.isCorrect).length
    const answeredQuestions = questionResults.filter(
      (item) => item.answered
    ).length
    const totalQuestions = questionResults.length

    return {
      challengeId: caseFile.id,
      title: caseFile.title,
      completed: (
        totalQuestions > 0 &&
        answeredQuestions === totalQuestions
      ),
      score,
      totalQuestions,
      answeredQuestions,
      results: questionResults,
    }
  })

  const totalQuestions = results.reduce(
    (total, item) => total + item.totalQuestions,
    0
  )
  const score = results.reduce(
    (total, item) => total + item.score,
    0
  )
  const answeredQuestions = results.reduce(
    (total, item) => total + item.answeredQuestions,
    0
  )
  const completedChallenges = results.filter(
    (item) => item.completed
  ).length
  const totalChallenges = validChallenges.length
  const completed = (
    totalQuestions > 0 &&
    totalChallenges > 0 &&
    completedChallenges === totalChallenges
  )

  return {
    score,
    totalQuestions,
    answeredQuestions,
    percentage: totalQuestions > 0
      ? Math.round((score / totalQuestions) * 100)
      : 0,
    passingScore: totalQuestions,
    completedChallenges,
    totalChallenges,
    completed,
    passed: (
      completed &&
      score === totalQuestions
    ),
    results,
  }
}
