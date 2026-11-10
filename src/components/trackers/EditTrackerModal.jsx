import { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

export function EditTrackerModal({ isOpen, onClose, onUpdate, tracker }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load existing data when modal opens
  useEffect(() => {
    if (tracker) {
      setTitle(tracker.title || '')
      setDescription(tracker.description || '')
    }
  }, [tracker, isOpen])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return setError('Title is required')
    setError(null)
    setLoading(true)

    try {
      await onUpdate(tracker.id, title, description)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Tracker">
      {error && <div className="text-danger-400 text-sm mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Tracker Title</label>
          <input
            type="text"
            autoFocus
            required
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
          />
        </div>
        <div>
          <label className="label">Description (Optional)</label>
          <textarea
            className="input resize-none h-24"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>
        <div className="flex justify-end space-x-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}