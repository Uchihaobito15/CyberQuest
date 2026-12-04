function PersistenceWarning({ status }) {
  if (status !== 'error') {
    return null
  }

  return (
    <div
      role="alert"
      className="mx-auto mb-6 w-full max-w-7xl px-5 sm:px-8"
    >
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-sm font-bold text-red-400"
            aria-hidden="true"
          >
            !
          </span>

          <div>
            <h3 className="text-sm font-bold text-red-400">
              Progress could not be saved
            </h3>

            <p className="mt-1 text-xs leading-6 text-red-300">
              Your progress could not be stored in this browser.
              Your latest mission completion and XP may be lost
              if you refresh or close this page.
            </p>

            <p className="mt-2 text-xs text-red-300/80">
              Check your browser storage settings and available
              storage space.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PersistenceWarning
