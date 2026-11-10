import { useState } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

export function CreateTrackerModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return setError('Title is required')
    setError(null)
    setLoading(true)

    try {
      await onCreate(title, description)
      setTitle('')
      setDescription('')
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Tracker">
      {error && <div className="text-red-400 text-sm mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Tracker Title</label>
          <input
            type="text"
            autoFocus
            required
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] focus:ring-1 focus:ring-[#ff5c7c] transition-colors"
            placeholder="e.g., Daily Coding, No Instagram"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Description (Optional)</label>
          <textarea
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] focus:ring-1 focus:ring-[#ff5c7c] transition-colors resize-none h-24"
            placeholder="Why are you tracking this?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4 border-t border-white/10 mt-6">
          <button 
            type="button" 
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Tracker'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}