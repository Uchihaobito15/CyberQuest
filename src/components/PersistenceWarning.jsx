
function PersistenceWarning({ status }) {
  if (
    status !== 'error' &&
    status !== 'corrupt' &&
    status !== 'recovered'
  ) {
    return null
  }

  const messages = {
    error: {
      title: 'Progress could not be saved',
      description:
        'Your progress could not be stored in this browser. Your latest mission completion and XP may be lost if you refresh or close this page.',
      guidance:
        'Check your browser storage settings and available storage space.',
      style: 'red',
    },
    corrupt: {
      title: 'Progress storage needs attention',
      description:
        'CyberQuest detected corrupted progress data or an untrustworthy reset identity. Automatic recovery and saving have been blocked to protect your existing data.',
      guidance:
        'Your original stored data has not been automatically replaced. Use the explicit Reset Progress action only if you accept losing the stored progress.',
      style: 'red',
    },
    recovered: {
      title: 'Progress partially recovered',
      description:
        'CyberQuest recovered valid mission completions and discarded invalid records. Some recent activity timestamps or mission records may be missing.',
      guidance:
        'A backup of the original stored progress was created before the recovered data was saved.',
      style: 'amber',
    },
  }

  const message = messages[status]

  const styles =
    message.style === 'amber'
      ? {
          border: 'border-amber-500/30',
          background: 'bg-amber-500/10',
          icon: 'bg-amber-500/20 text-amber-400',
          title: 'text-amber-400',
          text: 'text-amber-300',
        }
      : {
          border: 'border-red-500/30',
          background: 'bg-red-500/10',
          icon: 'bg-red-500/20 text-red-400',
          title: 'text-red-400',
          text: 'text-red-300',
        }

  return (
    <div
      role="alert"
      className="mx-auto mb-6 w-full max-w-7xl px-5 sm:px-8"
    >
      <div
        className={`rounded-xl border ${styles.border} ${styles.background} p-4`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${styles.icon}`}
            aria-hidden="true"
          >
            !
          </span>

          <div>
            <h3 className={`text-sm font-bold ${styles.title}`}>
              {message.title}
            </h3>

            <p className={`mt-1 text-xs leading-6 ${styles.text}`}>
              {message.description}
            </p>

            <p className={`mt-2 text-xs ${styles.text}`}>
              {message.guidance}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PersistenceWarning
