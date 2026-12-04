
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
} from 'lucide-react'

import { useProgress } from '../hooks/useProgress'

const difficultyStyles = {
  Easy: 'text-cyber-green bg-cyber-green/10 border-cyber-green/20',
  Medium: 'text-cyber-purple bg-cyber-purple/10 border-cyber-purple/20',
  Hard: 'text-red-400 bg-red-400/10 border-red-400/20',
}

function MissionDetails() {
  const { missionId } = useParams()
  const { missions, completeMission } = useProgress()

  const [feedback, setFeedback] = useState(null)

  const mission = missions.find(
    (item) => item.id === missionId
  )

  if (!mission) {
    return <Navigate to="/missions" replace />
  }

  const isCompleted = mission.status === 'completed'

  function handleComplete() {
    const result = completeMission(mission.id)

    if (result.alreadyCompleted) {
      setFeedback({
        type: 'info',
        message: 'This mission has already been completed.',
      })
      return
    }

    if (result.missionNotFound) {
      setFeedback({
        type: 'error',
        message: 'Mission could not be found.',
      })
      return
    }

    setFeedback({
      type: 'success',
      message: `Mission completed! You earned ${result.awardedXP} XP.`,
    })
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-5 py-8 sm:px-8">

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

          <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${difficultyStyles[mission.difficulty]}`}>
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

      <section className="rounded-2xl border border-cyber-green/20 bg-cyber-green/5 p-6">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <h3 className="flex items-center gap-2 font-bold text-cyber-text">
              {isCompleted ? (
                <>
                  <CheckCircle2 className="text-cyber-green" size={20} />
                  Mission Completed
                </>
              ) : (
                <>
                  <Trophy className="text-cyber-green" size={20} />
                  Ready to complete this mission?
                </>
              )}
            </h3>

            <p className="mt-2 text-xs text-cyber-muted">
              {isCompleted
                ? 'Your XP reward has already been recorded.'
                : 'Review the objectives before confirming completion.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleComplete}
            disabled={isCompleted}
            className="rounded-xl border border-cyber-green/30 bg-cyber-green px-6 py-3 text-sm font-bold text-cyber-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCompleted ? 'Already Completed' : 'Complete Mission'}
          </button>

        </div>

        {feedback && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-cyber-green/20 bg-cyber-green/10 p-4 text-sm text-cyber-green"
          >
            {feedback.message}
          </div>
        )}

        {!isCompleted && (
          <p className="mt-4 text-[11px] leading-5 text-cyber-muted">
            MVP note: Completion currently uses your confirmation.
            Actual challenge and answer validation will be implemented
            in the challenge-engine phase.
          </p>
        )}

      </section>

    </div>
  )
}

export default MissionDetails
