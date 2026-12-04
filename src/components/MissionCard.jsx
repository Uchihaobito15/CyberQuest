
import {
  Lock,
  MailWarning,
  FileSearch,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
} from 'lucide-react'

import { Link } from 'react-router-dom'

const iconMap = {
  lock: Lock,
  'mail-warning': MailWarning,
  'file-search': FileSearch,
}

const difficultyStyles = {
  Easy: 'border-cyber-green/20 bg-cyber-green/10 text-cyber-green',

  Medium: 'border-cyber-purple/20 bg-cyber-purple/10 text-cyber-purple',

  Hard: 'border-red-400/20 bg-red-400/10 text-red-400',
}

function MissionCard({ mission }) {
  const Icon = iconMap[mission.icon] || ShieldCheck

  const isCompleted = mission.status === 'completed'

  return (
    <article className="group rounded-2xl border border-cyber-border bg-cyber-surface p-5 transition duration-200 hover:-translate-y-1 hover:border-cyber-green/40 hover:bg-cyber-card">

      {/* Header */}
      <div className="flex items-start justify-between">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyber-green/20 bg-cyber-green/10">
          <Icon
            size={23}
            className="text-cyber-green"
          />
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${difficultyStyles[mission.difficulty] || difficultyStyles.Easy}`}
        >
          {mission.difficulty}
        </span>

      </div>

      {/* Content */}
      <div className="mt-5">

        <p className="text-[10px] font-semibold tracking-[0.15em] text-cyber-muted">
          {mission.category}
        </p>

        <h3 className="mt-2 text-lg font-bold text-cyber-text transition group-hover:text-cyber-green">
          {mission.title}
        </h3>

        <p className="mt-2 min-h-12 text-sm leading-6 text-cyber-muted">
          {mission.description}
        </p>

      </div>

      {/* Reward and status */}
      <div className="mt-5 flex items-center justify-between border-t border-cyber-border pt-4">

        <div className="flex items-center gap-2">
          <Zap
            size={16}
            className="text-cyber-green"
          />

          <span className="text-sm font-semibold text-cyber-green">
            {mission.xpReward} XP
          </span>
        </div>

        {isCompleted ? (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-cyber-green">
            <CheckCircle2 size={15} />
            Completed
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-cyber-muted">
            <CircleDot size={15} />
            Available
          </span>
        )}

      </div>

      {/* Action */}
      <Link
        to="/missions"
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cyber-green/20 bg-cyber-green/5 py-3 text-sm font-semibold text-cyber-green transition hover:bg-cyber-green hover:text-cyber-bg"
      >
        {isCompleted ? 'View Mission' : 'Explore Mission'}

        <ArrowUpRight size={16} />
      </Link>

    </article>
  )
}

export default MissionCard
