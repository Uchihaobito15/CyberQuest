import { useState } from 'react'

import {
  Activity,
  CheckCircle2,
  Clock,
  FileSearch,
  RotateCcw,
  ShieldAlert,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react'

import { logAnalysisChallenge } from '../../missions/logAnalysis'
import { validateLogAnalysisChallenge } from '../../engine/validator'

function LogAnalysisChallenge({
  onComplete,
  alreadyCompleted = false,
}) {
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [completionMessage, setCompletionMessage] = useState('')

  const challenges = logAnalysisChallenge.challenges
  const isPassed = Boolean(result?.passed)

  function handleAnswer(challengeId, questionId, optionId) {
    if (isPassed) return

    setAnswers((previous) => ({
      ...previous,
      [challengeId]: {
        ...previous[challengeId],
        [questionId]: optionId,
      },
    }))

    // A changed answer invalidates the previous assessment result.
    setResult(null)
    setError('')
    setCompletionMessage('')
  }

  function handleSubmit() {
    if (isPassed) return

    const allAnswered = challenges.every((challenge) =>
      challenge.questions.every(
        (question) => answers[challenge.id]?.[question.id] !== undefined
      )
    )

    if (!allAnswered) {
      setError('Answer all six questions before submitting the investigation.')
      return
    }

    const validation = validateLogAnalysisChallenge(answers)
    setResult(validation)
    setError('')

    if (!validation.passed) {
      setCompletionMessage('')
      return
    }

    if (alreadyCompleted) {
      setCompletionMessage(
        'This mission was previously completed. No additional XP was awarded.'
      )
      return
    }

    const completion = onComplete?.(validation)

    if (completion?.awardedXP > 0) {
      setCompletionMessage(`You earned ${completion.awardedXP} XP!`)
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
  }

  function handleReset() {
    setAnswers({})
    setResult(null)
    setError('')
    setCompletionMessage('')
  }

  return (
    <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <div className="rounded-xl border border-cyber-green/20 bg-cyber-green/10 p-3 text-cyber-green">
          <FileSearch size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-cyber-text">
            {logAnalysisChallenge.title}
          </h2>
          <p className="mt-2 text-xs leading-6 text-cyber-muted">
            {logAnalysisChallenge.instructions}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-cyber-border pb-5 text-xs text-cyber-muted">
        <span className="flex items-center gap-2">
          <Activity size={15} className="text-cyber-green" />
          3 investigation cases
        </span>
        <span className="flex items-center gap-2">
          <Target size={15} />
          6 questions
        </span>
        <span className="flex items-center gap-2">
          <Clock size={15} />
          Evidence-based analysis
        </span>
      </div>

      <div className="mt-5 rounded-lg border border-cyber-purple/20 bg-cyber-purple/5 p-3 text-xs leading-5 text-cyber-muted">
        <span className="font-bold text-cyber-purple">SIMULATION NOTICE: </span>
        These are synthetic training records. Public TEST-NET address ranges are used as placeholders. No system commands or network requests are performed.
      </div>

      <div className="mt-7 space-y-8">
        {challenges.map((challenge, challengeIndex) => {
          const caseResult = result?.results.find(
            (item) => item.challengeId === challenge.id
          )

          return (
            <article
              key={challenge.id}
              className="overflow-hidden rounded-xl border border-cyber-border bg-cyber-card"
            >
              <div className="border-b border-cyber-border p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-cyber-green">
                      CASE {String(challengeIndex + 1).padStart(2, '0')} / {challenges.length}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-cyber-text">
                      {challenge.title}
                    </h3>
                  </div>

                  <span className="rounded-full border border-cyber-border px-3 py-1 text-[10px] font-semibold text-cyber-muted">
                    {challenge.difficulty}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-cyber-muted">
                  {challenge.objective}
                </p>
              </div>

              <div className="p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-cyber-muted">
                  <ShieldAlert size={15} className="text-cyber-green" />
                  {challenge.logLabel}
                </div>

                <div className="overflow-x-auto rounded-lg border border-cyber-border">
                  <table className="min-w-[820px] w-full text-left text-[11px]">
                    <thead className="bg-cyber-surface text-cyber-muted">
                      <tr>
                        {['Timestamp', 'Event', 'User', 'Source IP', 'Status', 'Details'].map((heading) => (
                          <th
                            key={heading}
                            className="whitespace-nowrap px-3 py-3 font-semibold"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {challenge.logs.map((log, logIndex) => (
                        <tr
                          key={`${log.timestamp}-${logIndex}`}
                          className="border-t border-cyber-border"
                        >
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-cyber-muted">
                            {log.timestamp}
                          </td>
                          <td className="px-3 py-3 font-mono text-cyber-text">
                            {log.event}
                          </td>
                          <td className="px-3 py-3 font-mono text-cyber-text">
                            {log.user}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-cyber-purple">
                            {log.sourceIp}
                          </td>
                          <td className={`px-3 py-3 font-bold ${
                            log.status === 'FAILED'
                              ? 'text-red-400'
                              : 'text-cyber-green'
                          }`}>
                            {log.status}
                          </td>
                          <td className="px-3 py-3 text-cyber-muted">
                            {log.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 space-y-6">
                  {challenge.questions.map((question, questionIndex) => {
                    const questionResult = caseResult?.results.find(
                      (item) => item.questionId === question.id
                    )
                    const selectedAnswer = answers[challenge.id]?.[question.id]

                    return (
                      <div
                        key={question.id}
                        className="rounded-lg border border-cyber-border bg-cyber-surface p-4 sm:p-5"
                      >
                        <p className="text-[10px] font-bold tracking-wider text-cyber-green">
                          QUESTION {questionIndex + 1} OF {challenge.questions.length}
                        </p>

                        <h4 className="mt-2 font-semibold leading-6 text-cyber-text">
                          {question.prompt}
                        </h4>

                        <div className="mt-4 space-y-2">
                          {question.options.map((option, optionIndex) => {
                            const selected = selectedAnswer === option.id
                            const correct = (
                              questionResult &&
                              questionResult.correctAnswer === option.id
                            )
                            const incorrect = (
                              questionResult &&
                              selected &&
                              !questionResult.isCorrect
                            )

                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleAnswer(
                                  challenge.id,
                                  question.id,
                                  option.id
                                )}
                                disabled={isPassed}
                                aria-pressed={selected}
                                className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition disabled:cursor-not-allowed ${
                                  correct
                                    ? 'border-cyber-green bg-cyber-green/10 text-cyber-green'
                                    : incorrect
                                      ? 'border-red-500 bg-red-500/10 text-red-400'
                                      : selected
                                        ? 'border-cyber-green/60 bg-cyber-green/5 text-cyber-text'
                                        : 'border-cyber-border text-cyber-muted hover:border-cyber-green/50'
                                }`}
                              >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                                  {String.fromCharCode(65 + optionIndex)}
                                </span>
                                <span className="flex-1 leading-6">
                                  {option.text}
                                </span>
                                {correct && <CheckCircle2 size={17} className="mt-1 shrink-0" />}
                                {incorrect && <XCircle size={17} className="mt-1 shrink-0" />}
                              </button>
                            )
                          })}
                        </div>

                        {questionResult && (
                          <div className={`mt-4 rounded-lg border p-4 ${
                            questionResult.isCorrect
                              ? 'border-cyber-green/20 bg-cyber-green/5'
                              : 'border-red-500/20 bg-red-500/5'
                          }`}>
                            <p className={`text-[10px] font-bold tracking-wider ${
                              questionResult.isCorrect
                                ? 'text-cyber-green'
                                : 'text-red-400'
                            }`}>
                              {questionResult.isCorrect ? 'CORRECT ANSWER' : 'INCORRECT ANSWER'}
                            </p>
                            <p className="mt-2 text-xs leading-6 text-cyber-muted">
                              {questionResult.feedback}
                            </p>
                            <p className="mt-2 text-xs leading-6 text-cyber-muted">
                              <span className="font-bold text-cyber-text">Analysis: </span>
                              {questionResult.explanation}
                            </p>
                            <p className="mt-2 text-xs leading-6 text-cyber-muted">
                              <span className="font-bold text-cyber-text">Evidence: </span>
                              {questionResult.evidence}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {caseResult && (
                  <div className="mt-4 flex items-center justify-between rounded-lg border border-cyber-border bg-cyber-surface px-4 py-3 text-xs">
                    <span className="font-semibold text-cyber-muted">
                      Case score
                    </span>
                    <span className={caseResult.completed && caseResult.score === caseResult.totalQuestions
                      ? 'font-bold text-cyber-green'
                      : 'font-bold text-cyber-text'
                    }>
                      {caseResult.score}/{caseResult.totalQuestions} correct
                    </span>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-xl border border-cyber-border bg-cyber-card p-5">
          <p className="text-[10px] font-bold tracking-wider text-cyber-muted">
            INVESTIGATION RESULT
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-bold text-cyber-text">
                {result.score}/{result.totalQuestions}
              </p>
              <p className="mt-1 text-xs text-cyber-muted">
                {result.percentage}% accuracy
              </p>
            </div>

            <p className={`flex items-center gap-2 text-sm font-bold ${
              result.passed ? 'text-cyber-green' : 'text-red-400'
            }`}>
              {result.passed ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {result.passed ? 'MISSION PASSED' : 'MISSION NOT PASSED'}
            </p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-cyber-border">
            <div
              className="h-full rounded-full bg-cyber-green transition-all"
              style={{ width: `${result.percentage}%` }}
            />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {result.results.map((item) => (
              <div
                key={item.challengeId}
                className="rounded-lg border border-cyber-border bg-cyber-surface p-3"
              >
                <p className="text-xs font-semibold text-cyber-text">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-cyber-muted">
                  {item.score}/{item.totalQuestions} correct
                </p>
              </div>
            ))}
          </div>

          <p className={`mt-4 text-xs leading-6 ${
            result.passed ? 'text-cyber-green' : 'text-cyber-muted'
          }`}>
            {result.passed
              ? 'All three investigations are correct. Your mission reward status is shown below.'
              : 'Review the explanations and evidence above. Correct your selections and submit again. XP is awarded only after all six answers are correct.'}
          </p>
        </div>
      )}

      {completionMessage && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-cyber-green/20 bg-cyber-green/10 p-4 text-sm text-cyber-green"
        >
          <span className="inline-flex items-center gap-2 font-bold">
            <Zap size={16} />
            {completionMessage}
          </span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3 border-t border-cyber-border pt-5">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPassed}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyber-green px-6 py-3 text-sm font-bold text-cyber-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trophy size={17} />
          {result && !result.passed ? 'Submit Investigation Again' : 'Submit Investigation'}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={!Object.keys(answers).length && !result}
          className="flex items-center justify-center gap-2 rounded-xl border border-cyber-border px-5 py-3 text-sm font-semibold text-cyber-muted transition hover:border-cyber-green hover:text-cyber-green disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {!result && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-cyber-border pt-5 text-xs text-cyber-muted">
          <span className="flex items-center gap-2">
            <Clock size={14} />
            Three simulated investigations
          </span>
          <span className="flex items-center gap-2">
            <Trophy size={14} />
            250 XP mission reward
          </span>
        </div>
      )}
    </section>
  )
}

export default LogAnalysisChallenge
