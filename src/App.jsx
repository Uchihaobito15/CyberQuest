
import { useState } from 'react'
import IncidentReconstruction from './pages/IncidentReconstruction'
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

import Dashboard from './pages/Dashboard'
import Missions from './pages/Missions'
import MissionDetails from './pages/MissionDetails'
import Profile from './pages/Profile'
import Achievements from './pages/Achievements'

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-cyber-bg">

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        <Navbar
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="flex-1">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/missions"
              element={<Missions />}
            />

            <Route
              path="/missions/:missionId"
              element={<MissionDetails />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/achievements"
              element={<Achievements />}
            />
            <Route
  path="/incident-reconstruction"
  element={<IncidentReconstruction />}
/>
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </main>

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
