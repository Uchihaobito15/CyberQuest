
export function validatePasswordChallenge(answers, questions) {
  const totalQuestions = questions.length

  const results = questions.map((question) => {
    const selectedAnswer = answers[question.id]

    const isCorrect =
      selectedAnswer === question.correctAnswer

    return {
      questionId: question.id,
      selectedAnswer:
        selectedAnswer === undefined ? null : selectedAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      explanation: question.explanation,
    }
  })

  const score = results.filter(
    (result) => result.isCorrect
  ).length

  const passingScore = Math.ceil(totalQuestions * 0.75)

  return {
    score,
    totalQuestions,
    percentage: Math.round(
      (score / totalQuestions) * 100
    ),
    passed: score >= passingScore,
    results,
  }
}
