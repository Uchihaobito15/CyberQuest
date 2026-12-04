
import {
  UserRound,
  ShieldCheck,
  Zap,
  Target,
  Flag,
  Trophy,
  Activity,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react'

import { useProgress } from '../hooks/useProgress'
import PersistenceWarning from '../components/PersistenceWarning'

function Profile() {
  const {
    stats,
    persistenceStatus,
    resetProgress,
  } = useProgress()

  const handleResetProgress = () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset all your CyberQuest progress? This will permanently clear your completed missions and XP.'
    )

    if (!confirmed) return

    resetProgress()
  }

  const profileStats = [
    {
      title: 'Total XP',
      value: stats.totalXP.toLocaleString(),
      icon: Zap,
      color: 'text-cyber-green bg-cyber-green/10',
    },
    {
      title: 'Current Level',
      value: stats.level,
      icon: ShieldCheck,
      color: 'text-cyber-purple bg-cyber-purple/10',
    },
    {
      title: 'Missions Completed',
      value: stats.completedMissions,
      icon: Target,
      color: 'text-cyber-blue bg-cyber-blue/10',
    },
    {
      title: 'Missions Remaining',
      value: stats.remainingMissions,
      icon: Flag,
      color: 'text-orange-400 bg-orange-400/10',
    },
  ]

  const percentage = Math.round(
    (stats.currentLevelXP / stats.nextLevelXP) * 100
  )

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-5 py-8 sm:px-8">
      <PersistenceWarning status={persistenceStatus} />

      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyber-green">
          Operator Identity
        </p>

        <h1 className="mt-2 text-3xl font-bold text-cyber-text">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-cyber-muted">
          Your cybersecurity identity and learning progress.
        </p>
      </section>

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-cyber-green/30 bg-cyber-green/10">
            <UserRound size={38} className="text-cyber-green" />
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold text-cyber-text">
              {stats.name}
            </h2>

            <p className="mt-1 text-sm text-cyber-muted">
              Cyber Explorer
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-cyber-green/20 bg-cyber-green/5 px-3 py-1">
              <ShieldCheck size={14} className="text-cyber-green" />

              <span className="text-xs font-semibold text-cyber-green">
                Level {stats.level} Operator
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-cyber-muted">
            <Activity size={16} className="text-cyber-green" />
            Training environment
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-lg font-bold text-cyber-text">
          Performance Statistics
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {profileStats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.title}
                className="flex items-center gap-4 rounded-2xl border border-cyber-border bg-cyber-surface p-5"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <div>
                  <p className="text-sm text-cyber-muted">
                    {stat.title}
                  </p>

                  <h3 className="mt-1 text-2xl font-bold text-cyber-text">
                    {stat.value}
                  </h3>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-cyber-text">
              Operator Progression
            </h2>

            <p className="mt-1 text-xs text-cyber-muted">
              Progress towards your next level.
            </p>
          </div>

          <Trophy size={24} className="text-cyber-purple" />
        </div>

        <div className="mt-6 flex justify-between text-xs">
          <span className="font-semibold text-cyber-green">
            Level {stats.level}
          </span>

          <span className="text-cyber-muted">
            {stats.currentLevelXP} / {stats.nextLevelXP} XP
          </span>
        </div>

        <div
          className="mt-3 h-3 overflow-hidden rounded-full bg-cyber-border"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyber-green-dark to-cyber-green transition-all duration-700"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-cyber-muted">
          {stats.xpRemaining} XP remaining until your next level.
        </p>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle
            size={22}
            className="mt-1 shrink-0 text-red-400"
          />

          <div className="flex-1">
            <h2 className="font-bold text-red-400">
              Danger Zone
            </h2>

            <p className="mt-2 text-sm text-cyber-muted">
              Reset all mission progress, XP, and completion history.
              This action cannot be undone.
            </p>

            <button
              type="button"
              onClick={handleResetProgress}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              <RotateCcw size={16} />
              Reset Progress
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Profile
