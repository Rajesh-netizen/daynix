import { Routes, Route, Navigate } from 'react-router-dom'

function Placeholder({ name }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="card p-8 max-w-md text-center">
        <h1 className="font-display text-2xl text-accent-400 mb-2">DAYMARK</h1>
        <p className="text-ink-300 text-sm">
          Phase 1 complete. <span className="text-ink-100 font-medium">{name}</span>{' '}
          will arrive in Phase 2.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="Dashboard" />} />
      <Route path="/login" element={<Placeholder name="Login" />} />
      <Route path="/register" element={<Placeholder name="Register" />} />
      <Route path="/tracker/:id" element={<Placeholder name="Tracker Workspace" />} />
      <Route path="/settings" element={<Placeholder name="Settings" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}