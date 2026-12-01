
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderOpen, Trash2 } from 'lucide-react'
import { useLibrary } from '../hooks/useLibrary'
import { useTrackers } from '../hooks/useTrackers'
import { CreateCollectionModal } from '../components/library/CreateCollectionModal'
import { CreateTrackerModal } from '../components/trackers/CreateTrackerModal'
import { Skeleton } from '../components/ui/Skeleton'
import { Button } from '../components/ui/Button'
import { toast } from '../components/ui/Toast'
import * as Icons from 'lucide-react'

export default function Library() {
  const { collections, loading, addCollection, removeCollection } = useLibrary()
  const { addTracker } = useTrackers()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isTrackerOpen, setIsTrackerOpen] = useState(false)

  // Open tracker creation from the floating navigation.
  useEffect(() => {
    const handleOpenTracker = () => setIsTrackerOpen(true)

    window.addEventListener('open-create-tracker', handleOpenTracker)

    return () => {
      window.removeEventListener('open-create-tracker', handleOpenTracker)
    }
  }, [])

  const handleCreate = async (name, description, icon) => {
    try {
      await addCollection(name, description, icon)
      toast('Collection created!')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  const handleCreateTracker = async (title, description) => {
    try {
      await addTracker(title, description)
      toast('Tracker created!')
      setIsTrackerOpen(false)
    } catch (err) {
      toast(err.message || 'Could not create tracker.', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this collection? Your trackers will not be deleted.')) {
      try {
        await removeCollection(id)
        toast('Collection deleted.')
      } catch (err) {
        toast(err.message, 'error')
      }
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto pb-32">

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            My Library
          </h1>
          <p className="text-white/50 text-sm font-light">
            Group your trackers into custom collections.
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="hidden md:flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Collection
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-[160px] w-full" />
          <Skeleton className="h-[160px] w-full" />
        </div>
      ) : collections.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center border-dashed border-white/20 bg-white/5">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,92,124,0.1)]">
            <FolderOpen className="w-8 h-8 text-[#ff5c7c]" />
          </div>

          <h3 className="text-lg font-display font-medium text-white mb-2">
            Your library is empty
          </h3>

          <p className="text-sm text-white/50 max-w-sm mb-6">
            Create a collection to start organizing your trackers.
          </p>

          <Button onClick={() => setIsCreateOpen(true)}>
            Create Collection
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {collections.map((col) => {
            const IconComponent = Icons[col.icon] || Icons.FolderOpen
            const trackCount = col.collection_trackers?.length || 0

            return (
              <Link
                key={col.id}
                to={`/library/${col.id}`}
                className="card p-5 group flex flex-col relative transition-all duration-300 hover:border-white/30 bg-white/5 cursor-pointer hover:shadow-[0_8px_30px_rgba(255,92,124,0.1)]"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-[#ff5c7c]">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      handleDelete(col.id)
                    }}
                    className="text-white/30 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-all"
                    aria-label={`Delete ${col.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-display text-lg font-semibold text-white mb-1">
                  {col.name}
                </h3>

                <p className="text-xs text-white/50 line-clamp-2 mb-6 flex-1">
                  {col.description || 'No description'}
                </p>

                <div className="flex items-center justify-between text-xs font-medium text-white/40 border-t border-white/10 pt-4">
                  <span>
                    {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
                  </span>
                  <span className="text-[#ff8ca5] group-hover:text-[#ff5c7c] transition-colors">
                    Open →
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <CreateCollectionModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreate}
      />

      <CreateTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        onCreate={handleCreateTracker}
      />
    </div>
  )
}
