
import { Link } from 'react-router-dom'

import {
  Zap,
  ShieldCheck,
  Target,
  Flag,
  ArrowUpRight,
  Clock3,
  Trophy,
  Activity,
} from 'lucide-react'

import { useProgress } from '../hooks/useProgress'
import PersistenceWarning from '../components/PersistenceWarning'
import { getRecentActivity } from '../data/dashboard'

import XPBar from '../components/XPBar'
import MissionCard from '../components/MissionCard'

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5 transition hover:border-cyber-green/30">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-cyber-muted">{title}</p>

          <h3 className="mt-2 text-3xl font-bold tracking-tight text-cyber-text">
            {value}
          </h3>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>

      </div>

      <p className="mt-4 text-xs text-cyber-muted">
        {subtitle}
      </p>

    </div>
  )
}

function Dashboard() {
  const {
    progress,
    missions,
    stats,
    persistenceStatus,
  } = useProgress()

  const recentActivity = getRecentActivity(progress, missions)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-5 py-8 sm:px-8">

      <PersistenceWarning status={persistenceStatus} />

      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyber-green">
            Operator Dashboard
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-cyber-text sm:text-4xl">
            Welcome back, {stats.name}.
          </h1>

          <p className="mt-2 text-sm text-cyber-muted">
            Your next cybersecurity challenge awaits.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-cyber-green/20 bg-cyber-green/5 px-4 py-2 sm:self-auto">
          <Activity size={16} className="text-cyber-green" />

          <span className="text-xs font-semibold text-cyber-green">
            Training Active
          </span>
        </div>

      </section>

      <section>

        <div className="mb-4">
          <h2 className="text-lg font-bold text-cyber-text">
            Performance Overview
          </h2>

          <p className="mt-1 text-xs text-cyber-muted">
            Your actual cybersecurity learning statistics.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Experience"
            value={stats.totalXP.toLocaleString()}
            subtitle="Experience points earned"
            icon={Zap}
            color="bg-cyber-green/10 text-cyber-green"
          />

          <StatCard
            title="Current Level"
            value={String(stats.level).padStart(2, '0')}
            subtitle="Your operator rank"
            icon={ShieldCheck}
            color="bg-cyber-purple/10 text-cyber-purple"
          />

          <StatCard
            title="Missions Completed"
            value={String(stats.completedMissions).padStart(2, '0')}
            subtitle={`Out of ${stats.totalMissions} missions`}
            icon={Target}
            color="bg-cyber-blue/10 text-cyber-blue"
          />

          <StatCard
            title="Missions Remaining"
            value={String(stats.remainingMissions).padStart(2, '0')}
            subtitle="Challenges waiting for you"
            icon={Flag}
            color="bg-orange-400/10 text-orange-400"
          />

        </div>

      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        <div className="space-y-5 xl:col-span-2">

          <XPBar
            currentXP={stats.currentLevelXP}
            requiredXP={stats.nextLevelXP}
            level={stats.level}
          />

          <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyber-purple/10 text-cyber-purple">
                <Trophy size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-cyber-text">
                  Keep pushing forward
                </h3>

                <p className="mt-1 text-xs text-cyber-muted">
                  Complete missions to unlock achievements.
                </p>
              </div>

            </div>

            <Link
              to="/achievements"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyber-green hover:underline"
            >
              View achievements
              <ArrowUpRight size={14} />
            </Link>

          </div>

        </div>

        <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5">

          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-cyber-text">
              Recent Activity
            </h3>

            <Clock3 size={17} className="text-cyber-muted" />
          </div>

          {recentActivity.length > 0 ? (
            <div className="space-y-5">

              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-3">

                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyber-green shadow-[0_0_8px_#A3FF68]" />

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-medium text-cyber-text">
                      {activity.title}
                    </p>

                    <p className="mt-1 text-xs text-cyber-muted">
                      {activity.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] text-cyber-muted">
                        {activity.time}
                      </span>

                      <span className="text-[10px] font-semibold text-cyber-green">
                        {activity.xp}
                      </span>
                    </div>

                  </div>

                </div>
              ))}

            </div>
          ) : (
            <p className="text-sm leading-6 text-cyber-muted">
              No missions completed yet. Your activity will appear here.
            </p>
          )}

        </div>

      </section>

      <section>

        <div className="mb-5 flex items-end justify-between gap-3">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-cyber-green">
              Training Protocols
            </p>

            <h2 className="mt-2 text-xl font-bold text-cyber-text">
              Featured Missions
            </h2>

            <p className="mt-1 text-xs text-cyber-muted">
              Choose your next cybersecurity challenge.
            </p>
          </div>

          <Link
            to="/missions"
            className="inline-flex items-center gap-1 text-sm font-semibold text-cyber-green hover:underline"
          >
            View all
            <ArrowUpRight size={15} />
          </Link>

        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {missions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
            />
          ))}

        </div>

      </section>

    </div>
  )
}

export default Dashboard
