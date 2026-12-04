
import {
  Trophy,
  Flag,
  Search,
  Activity,
  ShieldCheck,
  Lock,
  Unlock,
} from 'lucide-react'

import { achievements } from '../data/achievements'
import { useProgress } from '../hooks/useProgress'
import PersistenceWarning from '../components/PersistenceWarning'

const iconMap = {
  flag: Flag,
  search: Search,
  activity: Activity,
  shield: ShieldCheck,
}

function Achievements() {
  const { progress, stats, persistenceStatus } = useProgress()

  const playerData = {
    progress,
    stats,
  }

  const playerAchievements = achievements.map((achievement) => ({
    ...achievement,
    unlocked: achievement.condition(playerData),
  }))

  const unlockedCount = playerAchievements.filter(
    (achievement) => achievement.unlocked
  ).length

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-5 py-8 sm:px-8">
      <PersistenceWarning status={persistenceStatus} />


      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyber-green">
          Operator Milestones
        </p>

        <h1 className="mt-2 text-3xl font-bold text-cyber-text">
          Achievements
        </h1>

        <p className="mt-2 text-sm text-cyber-muted">
          Recognition for your cybersecurity journey.
        </p>
      </section>

      <section className="rounded-2xl border border-cyber-border bg-cyber-surface p-6">

        <div className="flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyber-purple/10 text-cyber-purple">
            <Trophy size={28} />
          </div>

          <div>

            <h2 className="text-2xl font-bold text-cyber-text">
              {unlockedCount} / {achievements.length}
            </h2>

            <p className="text-sm text-cyber-muted">
              Achievements unlocked
            </p>

          </div>

        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-cyber-border">

          <div
            className="h-full rounded-full bg-gradient-to-r from-cyber-green-dark to-cyber-green transition-all duration-700"
            style={{
              width: `${(unlockedCount / achievements.length) * 100}%`,
            }}
          />

        </div>

      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {playerAchievements.map((achievement) => {
          const Icon = iconMap[achievement.icon] || Trophy

          return (
            <article
              key={achievement.id}
              className={`rounded-2xl border p-6 transition ${
                achievement.unlocked
                  ? 'border-cyber-green/30 bg-cyber-surface'
                  : 'border-cyber-border bg-cyber-surface/60 opacity-70'
              }`}
            >

              <div className="flex items-start justify-between">

                <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${
                  achievement.unlocked
                    ? 'bg-cyber-green/10 text-cyber-green'
                    : 'bg-cyber-card text-cyber-muted'
                }`}>
                  <Icon size={27} />
                </div>

                {achievement.unlocked ? (
                  <Unlock size={18} className="text-cyber-green" />
                ) : (
                  <Lock size={18} className="text-cyber-muted" />
                )}

              </div>

              <h3 className="mt-5 text-lg font-bold text-cyber-text">
                {achievement.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-cyber-muted">
                {achievement.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-cyber-border pt-4">

                <span className="text-xs text-cyber-muted">
                  {achievement.rarity}
                </span>

                <span className={`text-xs font-semibold ${
                  achievement.unlocked
                    ? 'text-cyber-green'
                    : 'text-cyber-muted'
                }`}>
                  {achievement.unlocked ? 'Unlocked' : 'Locked'}
                </span>

              </div>

            </article>
          )
        })}

      </section>

    </div>
  )
}

export default Achievements
