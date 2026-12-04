import { ShieldCheck, Terminal } from 'lucide-react'

function App() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-cyber-bg px-6">

      <div className="text-center max-w-lg">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-cyber-green/30 bg-cyber-green/10">
          <ShieldCheck
            size={42}
            className="text-cyber-green"
          />
        </div>

        <h1 className="text-4xl font-bold tracking-tight">
          Cyber<span className="text-cyber-green">Quest</span>
        </h1>

        <p className="mt-4 text-cyber-muted">
          Your cybersecurity journey begins here.
        </p>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-cyber-green/20 bg-cyber-green/5 px-4 py-2 text-sm text-cyber-green">
          <Terminal size={16} />
          Frontend initialization successful
        </div>

      </div>

    </main>
  )
}

export default App