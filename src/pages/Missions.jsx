
import { useState } from 'react'

import {
  Target,
  Search,
  ShieldCheck,
} from 'lucide-react'

import { useProgress } from '../hooks/useProgress'
import PersistenceWarning from '../components/PersistenceWarning'
import MissionCard from '../components/MissionCard'

function Missions() {
  const { missions, persistenceStatus } = useProgress()

  const [difficulty, setDifficulty] = useState('All')
  const [search, setSearch] = useState('')

  const filters = ['All', 'Easy', 'Medium', 'Hard']

  const filteredMissions = missions.filter((mission) => {
    const matchesDifficulty =
      difficulty === 'All' ||
      mission.difficulty === difficulty

    const searchTerm = search.toLowerCase()

    const matchesSearch =
      mission.title.toLowerCase().includes(searchTerm) ||
      mission.category.toLowerCase().includes(searchTerm)

    return matchesDifficulty && matchesSearch
  })

  const completedCount = missions.filter(
    (mission) => mission.status === 'completed'
  ).length

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-5 py-8 sm:px-8">
      <PersistenceWarning status={persistenceStatus} />


      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyber-green">
          Training Protocols
        </p>

        <h1 className="mt-2 text-3xl font-bold text-cyber-text sm:text-4xl">
          Mission Control
        </h1>

        <p className="mt-2 text-sm text-cyber-muted">
          Choose a challenge and sharpen your cybersecurity skills.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5">
          <Target className="text-cyber-green" size={22} />

          <h2 className="mt-3 text-2xl font-bold text-cyber-text">
            {missions.length}
          </h2>

          <p className="text-xs text-cyber-muted">
            Total Missions
          </p>
        </div>

        <div className="rounded-2xl border border-cyber-border bg-cyber-surface p-5">
          <ShieldCheck className="text-cyber-purple" size={22} />

          <h2 className="mt-3 text-2xl font-bold text-cyber-text">
            {completedCount}
          </h2>

          <p className="text-xs text-cyber-muted">
            Completed
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-cyber-border bg-cyber-surface p-5 sm:col-span-1">
          <Target className="text-cyber-blue" size={22} />

          <h2 className="mt-3 text-2xl font-bold text-cyber-text">
            {missions.length - completedCount}
          </h2>

          <p className="text-xs text-cyber-muted">
            Remaining
          </p>
        </div>

      </section>

      <section>
        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-cyber-muted"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search missions..."
            className="w-full rounded-xl border border-cyber-border bg-cyber-surface py-3 pl-12 pr-4 text-sm text-cyber-text outline-none placeholder:text-cyber-muted focus:border-cyber-green/50"
          />

        </div>
      </section>

      <section>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-lg font-bold text-cyber-text">
            Available Challenges
          </h2>

          <span className="text-xs text-cyber-muted">
            {filteredMissions.length} missions found
          </span>

        </div>

        <div className="flex flex-wrap gap-2">

          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setDifficulty(filter)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                difficulty === filter
                  ? 'border-cyber-green bg-cyber-green text-cyber-bg'
                  : 'border-cyber-border bg-cyber-surface text-cyber-muted hover:border-cyber-green/40 hover:text-cyber-text'
              }`}
            >
              {filter}
            </button>
          ))}

        </div>

      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {filteredMissions.length > 0 ? (
          filteredMissions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
            />
          ))
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-cyber-border p-12 text-center">

            <Search
              size={30}
              className="mx-auto text-cyber-muted"
            />

            <h3 className="mt-4 font-semibold text-cyber-text">
              No missions found
            </h3>

            <p className="mt-2 text-sm text-cyber-muted">
              Try another search or difficulty filter.
            </p>

          </div>
        )}

      </section>

    </div>
  )
}

export default Missions
