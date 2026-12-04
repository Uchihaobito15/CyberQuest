
import { Menu, ShieldCheck, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

function Navbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-cyber-border bg-cyber-bg/95 px-4 backdrop-blur-xl sm:px-6">

      {/* Left section */}
      <div className="flex items-center gap-3">

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg border border-cyber-border p-2 text-cyber-muted transition hover:bg-cyber-card hover:text-cyber-green lg:hidden"
        >
          <Menu size={20} />
        </button>

        {/* Mobile branding */}
        <div className="flex items-center gap-2 lg:hidden">
          <ShieldCheck
            size={23}
            className="text-cyber-green"
          />

          <span className="font-bold tracking-tight">
            Cyber<span className="text-cyber-green">Quest</span>
          </span>
        </div>

        {/* Desktop section label */}
        <div className="hidden lg:block">
          <p className="text-sm font-semibold tracking-wide text-cyber-text">
            OPERATOR CONSOLE
          </p>

          <p className="text-xs text-cyber-muted">
            Cybersecurity Training Environment
          </p>
        </div>

      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">

        {/* Environment status */}
        <div className="hidden items-center gap-2 rounded-full border border-cyber-green/20 bg-cyber-green/5 px-3 py-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-cyber-green shadow-[0_0_8px_#A3FF68]" />

          <span className="text-xs font-medium text-cyber-green">
            SYSTEM ONLINE
          </span>
        </div>

        {/* Profile shortcut */}
        <NavLink
          to="/profile"
          aria-label="Open profile"
          className={({ isActive }) =>
            `flex items-center gap-2 rounded-xl border p-2 transition ${
              isActive
                ? 'border-cyber-green/40 bg-cyber-green/10'
                : 'border-cyber-border hover:border-cyber-green/40 hover:bg-cyber-card'
            }`
          }
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyber-green/10 text-cyber-green">
            <UserRound size={18} />
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-cyber-text">
              Operator
            </p>

            <p className="text-[10px] text-cyber-muted">
              Cyber Explorer
            </p>
          </div>
        </NavLink>

      </div>
    </header>
  )
}

export default Navbar
