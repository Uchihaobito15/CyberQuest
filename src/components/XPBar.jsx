
function XPBar({
  currentXP = 0,
  requiredXP = 100,
  level = 1,
}) {
  const percentage =
    requiredXP > 0
      ? Math.min((currentXP / requiredXP) * 100, 100)
      : 0

  return (
    <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5">

      <div className="mb-4 flex items-center justify-between">

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyber-muted">
            Level Progress
          </p>

          <h3 className="mt-1 text-lg font-bold text-cyber-text">
            Level {String(level).padStart(2, '0')}
          </h3>
        </div>

        <div className="text-right">
          <p className="text-sm font-bold text-cyber-green">
            {currentXP} / {requiredXP} XP
          </p>

          <p className="mt-1 text-xs text-cyber-muted">
            {Math.round(percentage)}% completed
          </p>
        </div>

      </div>

      <div
        className="h-3 overflow-hidden rounded-full bg-cyber-border"
        role="progressbar"
        aria-label="XP progress towards next level"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyber-green-dark to-cyber-green transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-cyber-muted">
        {Math.max(requiredXP - currentXP, 0)} XP remaining until your next level.
      </p>

    </div>
  )
}

export default XPBar
