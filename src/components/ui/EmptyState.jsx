import { FolderOpen } from 'lucide-react'

export function EmptyState({ title, description, action }) {
  return (
    <div className="card p-10 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-ink-800 flex items-center justify-center mb-4">
        <FolderOpen className="w-8 h-8 text-ink-400" />
      </div>
      <h3 className="text-lg font-display font-medium text-ink-100 mb-2">{title}</h3>
      <p className="text-sm text-ink-400 max-w-sm mb-6">{description}</p>
      {action}
    </div>
  )
}