
import { useState } from 'react'

import {
  Link,
  useParams,
  Navigate,
} from 'react-router-dom'

import {
  ArrowLeft,
  Clock,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Target,
  Trophy,
  XCircle,
  RotateCcw,
} from 'lucide-react'

import { useProgress } from '../hooks/useProgress'
import PersistenceWarning from '../components/PersistenceWarning'
import { passwordChallenge } from '../missions/password'
import { validatePasswordChallenge } from '../engine/validator'
import PhishingChallenge from '../components/missions/PhishingChallenge'
import LogAnalysisChallenge from '../components/missions/LogAnalysisChallenge'

const difficultyStyles = {
  Easy: 'text-cyber-green bg-cyber-green/10 border-cyber-green/20',
  Medium: 'text-cyber-purple bg-cyber-purple/10 border-cyber-purple/20',
  Hard: 'text-red-400 bg-red-400/10 border-red-400/20',
}

function MissionDetails() {
  const { missionId } = useParams()
  const { missions, completeMission, persistenceStatus } = useProgress()

  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const mission = missions.find(
    (item) => item.id === missionId
  )

  if (!mission) {
    return <Navigate to="/missions" replace />
  }

  const isCompleted = mission.status === 'completed'

  const isPasswordMission =
    mission.id === 'password-security'

  const isPhishingMission =
    mission.id === 'phishing-detection'

  const isLogAnalysisMission =
    mission.id === 'log-analysis'

  function handleAnswer(questionId, answerIndex) {
    if (result?.passed) return

    setAnswers((previous) => ({
      ...previous,
      [questionId]: answerIndex,
    }))

    setResult(null)
    setFeedback(null)
  }

  function handlePasswordSubmit() {
    const questions = passwordChallenge.questions

    const allAnswered = questions.every(
      (question) =>
        answers[question.id] !== undefined
    )

    if (!allAnswered) {
      setFeedback({
        type: 'error',
        message: 'Please answer all questions before submitting.',
      })
      return
    }

    const validation = validatePasswordChallenge(
      answers,
      questions
    )

    setResult(validation)

    if (!validation.passed) {
      setFeedback({
        type: 'error',
        message: 'Assessment not passed. Review the explanations and try again.',
      })
      return
    }

    if (isCompleted) {
      setFeedback({
        type: 'info',
        message: 'Assessment passed! Your previous XP reward has already been recorded.',
      })
      return
    }

    const completion = completeMission(mission.id)

    if (completion.alreadyCompleted) {
      setFeedback({
        type: 'info',
        message: 'This mission has already been completed.',
      })
      return
    }

    if (completion.missionNotFound) {
      setFeedback({
        type: 'error',
        message: 'Mission could not be found.',
      })
      return
    }

    setFeedback({
      type: 'success',
      message: `Assessment passed! You earned ${completion.awardedXP} XP.`,
    })
  }

  function handlePhishingComplete(validation) {
    if (!validation?.passed || isCompleted) {
      return null
    }

    return completeMission(mission.id)
  }

  function handleLogAnalysisComplete(validation) {
    if (!validation?.passed || isCompleted) {
      return null
    }

    return completeMission(mission.id)
  }

  function resetChallenge() {
    setAnswers({})
    setResult(null)
    setFeedback(null)
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-5 py-8 sm:px-8">
      <PersistenceWarning status={persistenceStatus} />


      {/* Mission information */}

      <Link
        to="/missions"
        className="inline-flex items-center gap-2 text-sm text-cyber-muted hover:text-cyber-green"
      >
        <ArrowLeft size={17} />
        Back to Missions
      </Link>

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">

        <div className="flex flex-wrap items-center gap-2">

          <span className="rounded-full border border-cyber-green/20 bg-cyber-green/10 px-3 py-1 text-[10px] font-semibold text-cyber-green">
            {mission.category}
          </span>

          <span
            className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${
              difficultyStyles[mission.difficulty] || ''
            }`}
          >
            {mission.difficulty}
          </span>

        </div>

        <h1 className="mt-6 text-3xl font-bold text-cyber-text sm:text-4xl">
          {mission.title}
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-cyber-muted">
          {mission.description}
        </p>

        <div className="mt-7 flex flex-wrap gap-5 border-t border-cyber-border pt-6">

          <div className="flex items-center gap-2 text-sm text-cyber-green">
            <Zap size={18} />
            {mission.xpReward} XP Reward
          </div>

          <div className="flex items-center gap-2 text-sm text-cyber-muted">
            <Clock size={18} />
            {mission.estimatedTime}
          </div>

          <div className="flex items-center gap-2 text-sm text-cyber-muted">
            <ShieldCheck size={18} />
            Cybersecurity Training
          </div>

        </div>

      </section>

      {/* Mission objectives */}

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">

        <div className="flex items-center gap-3">
          <Target className="text-cyber-green" size={22} />

          <h2 className="text-xl font-bold text-cyber-text">
            Mission Objectives
          </h2>
        </div>

        <div className="mt-6 space-y-4">

          {mission.objectives.map((objective, index) => (
            <div key={index} className="flex items-start gap-3">

              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cyber-green/20 bg-cyber-green/10 text-xs font-semibold text-cyber-green">
                {index + 1}
              </div>

              <p className="text-sm leading-6 text-cyber-muted">
                {objective}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* Skills */}

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">

        <h2 className="text-lg font-bold text-cyber-text">
          Skills you'll develop
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">

          {mission.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-cyber-border bg-cyber-card px-3 py-2 text-xs text-cyber-muted"
            >
              {skill}
            </span>
          ))}

        </div>

      </section>

      {/* Interactive Password Challenge */}

      {isPasswordMission && (
        <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">

          <div className="flex items-center gap-3">

            <ShieldCheck
              className="text-cyber-green"
              size={24}
            />

            <div>
              <h2 className="text-xl font-bold text-cyber-text">
                {passwordChallenge.title}
              </h2>

              <p className="mt-1 text-xs text-cyber-muted">
                {passwordChallenge.instructions}
              </p>
            </div>

          </div>

          <div className="mt-6 space-y-7">

            {passwordChallenge.questions.map((question, index) => {
              const questionResult = result?.results.find(
                (item) => item.questionId === question.id
              )

              return (
                <div
                  key={question.id}
                  className="rounded-xl border border-cyber-border bg-cyber-card p-5"
                >

                  <p className="text-xs font-semibold text-cyber-green">
                    QUESTION {index + 1} OF {passwordChallenge.questions.length}
                  </p>

                  <h3 className="mt-3 font-semibold text-cyber-text">
                    {question.question}
                  </h3>

                  <div className="mt-4 space-y-3">

                    {question.options.map((option, optionIndex) => {
                      const selected =
                        answers[question.id] === optionIndex

                      const correct =
                        questionResult?.correctAnswer === optionIndex

                      const wrong =
                        questionResult?.selectedAnswer === optionIndex &&
                        !questionResult.isCorrect

                      return (
                        <button
                          key={optionIndex}
                          type="button"
                          onClick={() =>
                            handleAnswer(question.id, optionIndex)
                          }
                          disabled={Boolean(result?.passed)}
                          className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition ${
                            correct && result
                              ? 'border-cyber-green bg-cyber-green/10 text-cyber-green'
                              : wrong
                                ? 'border-red-500 bg-red-500/10 text-red-400'
                                : selected
                                  ? 'border-cyber-green bg-cyber-green/10 text-cyber-text'
                                  : 'border-cyber-border text-cyber-muted hover:border-cyber-green/50'
                          }`}
                        >

                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>

                          <span className="flex-1">
                            {option}
                          </span>

                          {result && correct && (
                            <CheckCircle2 size={17} />
                          )}

                          {result && wrong && (
                            <XCircle size={17} />
                          )}

                        </button>
                      )
                    })}

                  </div>

                  {questionResult && (
                    <div className="mt-4 rounded-lg border border-cyber-border bg-cyber-surface p-4">

                      <p className={`text-xs font-bold ${
                        questionResult.isCorrect
                          ? 'text-cyber-green'
                          : 'text-red-400'
                      }`}>
                        {questionResult.isCorrect
                          ? 'CORRECT ANSWER'
                          : 'INCORRECT ANSWER'}
                      </p>

                      <p className="mt-2 text-xs leading-6 text-cyber-muted">
                        {questionResult.explanation}
                      </p>

                    </div>
                  )}

                </div>
              )
            })}

          </div>

          {/* Assessment result */}

          {result && (
            <div className="mt-6 rounded-xl border border-cyber-border bg-cyber-card p-5">

              <p className="text-xs font-semibold text-cyber-muted">
                ASSESSMENT RESULT
              </p>

              <p className="mt-2 text-3xl font-bold text-cyber-text">
                {result.score}/{result.totalQuestions}
              </p>

              <p className="mt-2 text-sm text-cyber-muted">
                {result.percentage}% accuracy
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-cyber-border">

                <div
                  className="h-full rounded-full bg-cyber-green transition-all"
                  style={{
                    width: `${result.percentage}%`,
                  }}
                />

              </div>

              <p className={`mt-4 text-sm font-semibold ${
                result.passed
                  ? 'text-cyber-green'
                  : 'text-red-400'
              }`}>
                {result.passed
                  ? 'Assessment passed!'
                  : 'Assessment failed. Review and try again.'}
              </p>

            </div>
          )}

          {/* Feedback */}

          {feedback && (
            <div
              role="status"
              className={`mt-5 rounded-xl border p-4 text-sm ${
                feedback.type === 'success'
                  ? 'border-cyber-green/20 bg-cyber-green/10 text-cyber-green'
                  : feedback.type === 'error'
                    ? 'border-red-500/20 bg-red-500/10 text-red-400'
                    : 'border-cyber-border bg-cyber-card text-cyber-muted'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Assessment controls */}

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={handlePasswordSubmit}
              disabled={Boolean(result?.passed)}
              className="flex-1 rounded-xl bg-cyber-green px-6 py-3 text-sm font-bold text-cyber-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Assessment
            </button>

            <button
              type="button"
              onClick={resetChallenge}
              className="flex items-center justify-center gap-2 rounded-xl border border-cyber-border px-5 py-3 text-sm font-semibold text-cyber-muted hover:border-cyber-green hover:text-cyber-green"
            >
              <RotateCcw size={16} />
              Retry
            </button>

          </div>

        </section>
      )}

      {/* Interactive Phishing Challenge */}

      {isPhishingMission && (
        <PhishingChallenge
          onComplete={handlePhishingComplete}
          alreadyCompleted={isCompleted}
        />
      )}

      {/* Interactive Log Analysis Challenge */}

      {isLogAnalysisMission && (
        <LogAnalysisChallenge
          onComplete={handleLogAnalysisComplete}
          alreadyCompleted={isCompleted}
        />
      )}

      {/* Other missions: validation not implemented yet */}

      {!isPasswordMission && !isPhishingMission && !isLogAnalysisMission && (
        <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <h3 className="flex items-center gap-2 font-bold text-cyber-text">

                {isCompleted ? (
                  <>
                    <CheckCircle2
                      className="text-cyber-green"
                      size={20}
                    />
                    Mission Completed
                  </>
                ) : (
                  <>
                    <Trophy
                      className="text-cyber-purple"
                      size={20}
                    />
                    Challenge Under Development
                  </>
                )}

              </h3>

              <p className="mt-2 text-sm leading-6 text-cyber-muted">

                {isCompleted
                  ? 'Your previous XP reward has already been recorded.'
                  : 'The interactive challenge and assessment system for this mission is not available yet.'}

              </p>

            </div>

            {!isCompleted && (
              <span className="shrink-0 rounded-lg border border-cyber-border bg-cyber-card px-4 py-3 text-xs font-semibold text-cyber-muted">
                Validation Pending
              </span>
            )}

          </div>

        </section>
      )}

    </div>
  )
}

export default MissionDetails
