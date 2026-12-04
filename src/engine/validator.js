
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
