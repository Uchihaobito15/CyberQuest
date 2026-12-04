
import { useState } from 'react'
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import {
  LayoutDashboard,
  Target,
  UserRound,
  Trophy,
} from 'lucide-react'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

// Temporary placeholder for pages.
// Actual page implementations come in Phase 4 and Phase 5.
function PagePlaceholder({ title, description, icon: Icon }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">

      <div className="mb-8 flex items-center gap-4">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyber-green/20 bg-cyber-green/10">
          <Icon
            size={24}
            className="text-cyber-green"
          />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-cyber-text">
            {title}
          </h2>

          <p className="mt-1 text-sm text-cyber-muted">
            {description}
          </p>
        </div>

      </div>

      <div className="rounded-2xl border border-dashed border-cyber-border bg-cyber-surface/50 p-10 text-center">

        <p className="text-sm font-medium text-cyber-text">
          {title} module
        </p>

        <p className="mt-2 text-xs text-cyber-muted">
          This section will be implemented in the upcoming development phase.
        </p>

      </div>

    </section>
  )
}

function App() {

  // Controls mobile sidebar visibility
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-cyber-bg">

      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      {/* Main application area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* Navbar */}
        <Navbar
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Page content */}
        <main className="flex-1">

          <Routes>

            <Route
              path="/"
              element={
                <PagePlaceholder
                  title="Dashboard"
                  description="Your cybersecurity command center."
                  icon={LayoutDashboard}
                />
              }
            />

            <Route
              path="/missions"
              element={
                <PagePlaceholder
                  title="Missions"
                  description="Explore your cybersecurity challenges."
                  icon={Target}
                />
              }
            />

            <Route
              path="/profile"
              element={
                <PagePlaceholder
                  title="Profile"
                  description="Your operator identity and progress."
                  icon={UserRound}
                />
              }
            />

            <Route
              path="/achievements"
              element={
                <PagePlaceholder
                  title="Achievements"
                  description="Your cybersecurity milestones."
                  icon={Trophy}
                />
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </main>

        {/* Footer */}
        <footer className="border-t border-cyber-border px-6 py-4 text-center">
          <p className="text-[11px] text-cyber-muted">
            © 2026 CyberQuest · Learn. Defend. Conquer.
          </p>
        </footer>

      </div>

    </div>
  )
}

export default App
