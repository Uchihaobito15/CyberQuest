
import { useState } from 'react'

import {
  Mail,
  ShieldAlert,
  Link2,
  Search,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  AlertTriangle,
  Clock,
  Target,
} from 'lucide-react'

import { phishingChallenge } from '../../missions/phishing'
import { validatePhishingChallenge } from '../../engine/validator'

function PhishingChallenge({ onComplete, alreadyCompleted = false }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [feedbackResult, setFeedbackResult] = useState(null)
  const [finalResult, setFinalResult] = useState(null)
  const [completionMessage, setCompletionMessage] = useState('')
  const [error, setError] = useState('')
  const [wasAlreadyCompleted] = useState(alreadyCompleted)

  const investigations = phishingChallenge.investigations
  const currentInvestigation = investigations[currentIndex]

  const currentAnswers = answers[currentInvestigation.id] || {}

  const isSubmitted = Boolean(feedbackResult)
  const isLastInvestigation = currentIndex === investigations.length - 1

  const progressPercentage = (
    ((currentIndex + (isSubmitted ? 1 : 0)) / investigations.length) * 100
  )

  function handleAnswer(questionId, optionId) {
    if (isSubmitted || finalResult) return

    setAnswers((previous) => ({
      ...previous,
      [currentInvestigation.id]: {
        ...previous[currentInvestigation.id],
        [questionId]: optionId,
      },
    }))

    setError('')
  }

  function handleSubmit() {
    const requiredQuestions = [
      ...currentInvestigation.checks.map((check) => check.id),
      'classification',
    ]

    const allAnswered = requiredQuestions.every(
      (questionId) => currentAnswers[questionId] !== undefined
    )

    if (!allAnswered) {
      setError('Complete all four investigation questions before submitting.')
      return
    }

    const validation = validatePhishingChallenge(answers)

    const investigationResult = validation.results.find(
      (item) => item.investigationId === currentInvestigation.id
    )

    setFeedbackResult(investigationResult)
    setError('')

    if (isLastInvestigation) {
      setFinalResult(validation)

      if (validation.passed && !wasAlreadyCompleted) {
        const completion = onComplete?.(validation)

        if (completion?.awardedXP > 0) {
          setCompletionMessage(
            `You earned ${completion.awardedXP} XP!`
          )
        } else if (completion?.alreadyCompleted) {
          setCompletionMessage(
            'This mission was already completed. No additional XP was awarded.'
          )
        } else if (completion?.missionNotFound) {
          setCompletionMessage(
            'The mission passed, but its XP reward could not be recorded because the mission was not found.'
          )
        } else {
          setCompletionMessage(
            'The mission passed, but the XP award could not be confirmed.'
          )
        }
      } else if (validation.passed && wasAlreadyCompleted) {
        setCompletionMessage(
          'This mission was previously completed. No additional XP was awarded.'
        )
      }
    }
  }

  function handleNext() {
    if (!isSubmitted || isLastInvestigation) return

    setCurrentIndex((previous) => previous + 1)
    setFeedbackResult(null)
    setError('')
  }

  function handleRetry() {
    setCurrentIndex(0)
    setAnswers({})
    setFeedbackResult(null)
    setFinalResult(null)
    setCompletionMessage('')
    setError('')
  }

  function renderQuestion(question, number, questionResult) {
    const selectedAnswer = currentAnswers[question.id]

    return (
      <div
        key={question.id}
        className="rounded-xl border border-cyber-border bg-cyber-card p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-cyber-green">
          Investigation {number}
        </p>

        <h3 className="mt-3 font-semibold text-cyber-text">
          {question.label}
        </h3>

        <p className="mt-2 text-sm leading-6 text-cyber-muted">
          {question.prompt}
        </p>

        <div className="mt-4 space-y-3">
          {question.options.map((option, index) => {
            const selected = selectedAnswer === option.id

            const correct = (
              questionResult &&
              questionResult.correctAnswer === option.id
            )

            const wrong = (
              questionResult &&
              questionResult.selectedAnswer === option.id &&
              !questionResult.isCorrect
            )

            return (
              <button
                key={option.id}
                type="button"
                disabled={isSubmitted || Boolean(finalResult)}
                aria-pressed={selected}
                onClick={() => handleAnswer(question.id, option.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition ${
                  correct
                    ? 'border-cyber-green bg-cyber-green/10 text-cyber-green'
                    : wrong
                      ? 'border-red-500 bg-red-500/10 text-red-400'
                      : selected
                        ? 'border-cyber-green bg-cyber-green/10 text-cyber-text'
                        : 'border-cyber-border text-cyber-muted hover:border-cyber-green/50'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="flex-1">
                  {option.text}
                </span>

                {correct && <CheckCircle2 size={18} />}

                {wrong && <XCircle size={18} />}
              </button>
            )
          })}
        </div>

        {questionResult && (
          <div className="mt-4 rounded-lg border border-cyber-border bg-cyber-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <p className={`text-xs font-bold ${
                questionResult.isCorrect
                  ? 'text-cyber-green'
                  : 'text-red-400'
              }`}>
                {questionResult.isCorrect ? 'CORRECT' : 'INCORRECT'}
              </p>

              <span className="text-xs font-semibold text-cyber-muted">
                +{questionResult.pointsEarned}/{questionResult.pointsPossible} points
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-cyber-muted">
              {questionResult.explanation}
            </p>

            {questionResult.evidence && (
              <div className="mt-3 border-l-2 border-cyber-green pl-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyber-green">
                  Evidence
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-cyber-muted">
                  {questionResult.evidence}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="space-y-6 rounded-2xl border border-cyber-border bg-cyber-surface p-5 sm:p-8">

      {/* Challenge heading */}

      <div className="flex items-start gap-3">
        <div className="rounded-xl border border-cyber-green/20 bg-cyber-green/10 p-3">
          <ShieldAlert className="text-cyber-green" size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-cyber-text">
            {phishingChallenge.title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-cyber-muted">
            {phishingChallenge.instructions}
          </p>
        </div>
      </div>

      {/* Progress */}

      <div className="rounded-xl border border-cyber-border bg-cyber-card p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold text-cyber-muted">
            INVESTIGATION PROGRESS
          </p>

          <p className="text-xs font-semibold text-cyber-green">
            {Math.round(progressPercentage)}%
          </p>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-cyber-border">
          <div
            className="h-full rounded-full bg-cyber-green transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-cyber-muted">
          <span>
            Investigation {currentIndex + 1} of {investigations.length}
          </span>

          <span>
            {phishingChallenge.totalPoints} possible points
          </span>
        </div>
      </div>

      {/* Email evidence */}

      {!finalResult && (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cyber-green">
                Case File {String(currentIndex + 1).padStart(2, '0')}
              </p>

              <h3 className="mt-2 text-xl font-bold text-cyber-text">
                {currentInvestigation.title}
              </h3>
            </div>

            <span className="shrink-0 rounded-full border border-cyber-purple/20 bg-cyber-purple/10 px-3 py-1 text-xs font-semibold text-cyber-purple">
              {currentInvestigation.difficulty}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-cyber-border bg-cyber-card">

            <div className="flex items-center gap-2 border-b border-cyber-border p-4">
              <Mail size={18} className="text-cyber-green" />

              <p className="text-sm font-bold text-cyber-text">
                Email Evidence
              </p>

              <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-cyber-muted">
                Simulated Email
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyber-muted">
                  Sender
                </p>

                <p className="mt-1 break-all text-sm font-semibold text-cyber-text">
                  {currentInvestigation.email.senderName}
                </p>

                <p className="mt-1 break-all text-xs text-cyber-muted">
                  {currentInvestigation.email.senderEmail}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-cyber-muted">
                    Recipient
                  </p>

                  <p className="mt-1 break-all text-xs text-cyber-muted">
                    {currentInvestigation.email.recipient}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-cyber-muted">
                    Date
                  </p>

                  <p className="mt-1 text-xs text-cyber-muted">
                    {currentInvestigation.email.date}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyber-muted">
                  Subject
                </p>

                <p className="mt-1 text-sm font-semibold text-cyber-text">
                  {currentInvestigation.email.subject}
                </p>
              </div>

              <div className="border-t border-cyber-border pt-4">
                <p className="whitespace-pre-line text-sm leading-7 text-cyber-muted">
                  {currentInvestigation.email.body}
                </p>
              </div>

              <div className="rounded-lg border border-cyber-border bg-cyber-surface p-4">
                <div className="flex items-center gap-2">
                  <Link2 size={16} className="text-cyber-green" />

                  <p className="text-xs font-bold text-cyber-text">
                    Embedded Link
                  </p>
                </div>

                <p className="mt-3 text-sm font-semibold text-cyber-green">
                  {currentInvestigation.email.linkText}
                </p>

                <p className="mt-2 break-all font-mono text-xs leading-5 text-cyber-muted">
                  {currentInvestigation.email.url}
                </p>

                <p className="mt-3 flex items-center gap-2 text-[10px] text-cyber-muted">
                  <AlertTriangle size={13} className="text-yellow-500" />
                  Simulated link. Do not open.
                </p>
              </div>
            </div>
          </div>

          {/* Analysis questions */}

          <div className="flex items-center gap-2">
            <Search size={19} className="text-cyber-green" />

            <h3 className="font-bold text-cyber-text">
              Analyze the Evidence
            </h3>
          </div>

          <div className="space-y-5">
            {currentInvestigation.checks.map((question, index) => {
              const questionResult = feedbackResult?.checks.find(
                (item) => item.questionId === question.id
              )

              return renderQuestion(
                question,
                index + 1,
                questionResult
              )
            })}

            {renderQuestion(
              {
                ...currentInvestigation.classification,
                id: 'classification',
                label: 'Final Classification',
              },
              4,
              feedbackResult?.classification
            )}
          </div>

          {/* Error */}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          {/* Submit / continue */}

          {!isSubmitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyber-green px-6 py-4 text-sm font-bold text-cyber-bg transition hover:brightness-110"
            >
              Submit Investigation
              <ArrowRight size={17} />
            </button>
          ) : !isLastInvestigation ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyber-green px-6 py-4 text-sm font-bold text-cyber-bg transition hover:brightness-110"
            >
              Next Investigation
              <ArrowRight size={17} />
            </button>
          ) : null}
        </>
      )}

      {/* Final results */}

      {finalResult && (
        <div className="space-y-5">

          <div className="rounded-xl border border-cyber-border bg-cyber-card p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-cyber-green/20 bg-cyber-green/10">
              {finalResult.passed ? (
                <Trophy size={30} className="text-cyber-green" />
              ) : (
                <ShieldAlert size={30} className="text-red-400" />
              )}
            </div>

            <h3 className="mt-4 text-2xl font-bold text-cyber-text">
              {finalResult.passed
                ? 'Investigation Complete!'
                : 'Investigation Not Passed'}
            </h3>

            <p className="mt-2 text-sm text-cyber-muted">
              {finalResult.passed
                ? 'You successfully completed all three investigations.'
                : 'Your score is below the required passing score. Review your evidence and try again.'}
            </p>

            <div className="mt-6">
              <p className="text-4xl font-bold text-cyber-text">
                {finalResult.score}
                <span className="text-lg text-cyber-muted">
                  /{finalResult.totalPoints}
                </span>
              </p>

              <p className="mt-2 text-sm text-cyber-muted">
                {finalResult.percentage}% accuracy
              </p>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-cyber-border">
              <div
                className="h-full rounded-full bg-cyber-green transition-all"
                style={{ width: `${finalResult.percentage}%` }}
              />
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-cyber-muted">
              <Target size={15} />
              Required score: {finalResult.passingScore}/{finalResult.totalPoints}
            </div>

            <div className={`mt-5 flex items-center justify-center gap-2 text-sm font-bold ${
              finalResult.passed
                ? 'text-cyber-green'
                : 'text-red-400'
            }`}>
              {finalResult.passed ? (
                <CheckCircle2 size={18} />
              ) : (
                <XCircle size={18} />
              )}

              {finalResult.passed ? 'MISSION PASSED' : 'MISSION FAILED'}
            </div>

            {finalResult.passed && (
              <p className="mt-3 text-xs text-cyber-muted">
                {completionMessage || (
                  wasAlreadyCompleted
                    ? 'This mission was previously completed. No additional XP was awarded.'
                    : 'The mission passed, but the XP award could not be confirmed.'
                )}
              </p>
            )}
          </div>

          {/* Individual investigation scores */}

          <div className="space-y-3">
            <h3 className="font-bold text-cyber-text">
              Investigation Breakdown
            </h3>

            {finalResult.results.map((item, index) => (
              <div
                key={item.investigationId}
                className="flex items-center justify-between gap-3 rounded-lg border border-cyber-border bg-cyber-card p-4"
              >
                <div>
                  <p className="text-xs font-bold text-cyber-muted">
                    CASE {index + 1}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-cyber-text">
                    {item.title}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-cyber-green">
                    {item.score}/{item.totalPoints}
                  </p>

                  <p className="mt-1 text-[10px] text-cyber-muted">
                    {item.completed ? 'Completed' : 'Incomplete'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {(!finalResult.passed || wasAlreadyCompleted) && (
            <button
              type="button"
              onClick={handleRetry}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyber-border px-6 py-4 text-sm font-bold text-cyber-muted transition hover:border-cyber-green hover:text-cyber-green"
            >
              <RotateCcw size={17} />
              Retry Investigation
            </button>
          )}


        </div>
      )}

      {/* Challenge footer */}

      {!finalResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cyber-border pt-5 text-xs text-cyber-muted">
          <span className="flex items-center gap-2">
            <Clock size={14} />
            Evidence-based investigation
          </span>

          <span className="flex items-center gap-2">
            <Trophy size={14} />
            150 XP mission reward
          </span>
        </div>
      )}

    </section>
  )
}

export default PhishingChallenge
