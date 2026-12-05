
import {
  ShieldCheck,
  LayoutDashboard,
  Target,
  UserRound,
  Trophy,
  X,
  ChevronRight,
  Activity,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

const navigationItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Missions',
    path: '/missions',
    icon: Target,
  },
  {
    name: 'Incident Reconstruction',
    path: '/incident-reconstruction',
    icon: Activity,
  },
  {
    name: 'Profile',
    path: '/profile',
    icon: UserRound,
  },
  {
    name: 'Achievements',
    path: '/achievements',
    icon: Trophy,
  },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile background overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-72 flex-col
          border-r border-cyber-border bg-cyber-surface
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand section */}
        <div className="flex h-16 items-center justify-between border-b border-cyber-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyber-green/30 bg-cyber-green/10">
              <ShieldCheck
                size={22}
                className="text-cyber-green"
              />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-cyber-text">
                Cyber<span className="text-cyber-green">Quest</span>
              </h1>

              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cyber-muted">
                Learn · Defend · Conquer
              </p>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-cyber-muted hover:bg-cyber-card hover:text-cyber-text lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-cyber-muted">
            Main Menu
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `
                    group flex items-center justify-between
                    rounded-xl px-3 py-3 transition-all duration-200
                    ${
                      isActive
                        ? 'border border-cyber-green/20 bg-cyber-green/10 text-cyber-green'
                        : 'border border-transparent text-cyber-muted hover:bg-cyber-card hover:text-cyber-text'
                    }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? 'text-cyber-green'
                            : 'text-cyber-muted group-hover:text-cyber-green'
                        }
                      />

                      <span className="text-sm font-medium">
                        {item.name}
                      </span>
                    </div>

                    {isActive && (
                      <ChevronRight
                        size={16}
                        className="text-cyber-green"
                      />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom status card */}
        <div className="border-t border-cyber-border p-4">
          <div className="rounded-xl border border-cyber-green/15 bg-cyber-green/5 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Activity
                size={16}
                className="text-cyber-green"
              />

              <span className="text-xs font-semibold text-cyber-text">
                Training Environment
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyber-green" />

              <span className="text-xs text-cyber-muted">
                Local environment active
              </span>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] text-cyber-muted">
            CYBERQUEST · MVP EDITION
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
