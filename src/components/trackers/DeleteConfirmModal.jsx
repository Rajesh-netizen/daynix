import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { AlertTriangle } from 'lucide-react'

export function DeleteConfirmModal({ isOpen, onClose, onConfirm, trackerTitle }) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    await onConfirm()
    setLoading(false)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Tracker">
      <div className="flex flex-col items-center text-center space-y-4 pt-2">
        <div className="w-12 h-12 rounded-full bg-danger-500/10 flex items-center justify-center text-danger-400 mb-2">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-ink-100 font-medium mb-1">
            Are you sure you want to delete <strong>"{trackerTitle}"</strong>?
          </p>
          <p className="text-sm text-ink-400">
            This action cannot be undone. All completion history and streaks will be permanently lost.
          </p>
        </div>
        <div className="flex w-full justify-end space-x-3 pt-4">
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={handleConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Tracker'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}