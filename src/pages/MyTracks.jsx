
import { useState, useRef, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Flame, CheckCircle2, MoreVertical, Trash, Check, Pencil,
  Search, SlidersHorizontal, Archive, RotateCcw, Copy, FolderOpen
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrackers } from '../hooks/useTrackers'
import { useCompletions } from '../hooks/useCompletions'
import { EditTrackerModal } from '../components/trackers/EditTrackerModal'
import { DeleteConfirmModal } from '../components/trackers/DeleteConfirmModal'
import { CreateTrackerModal } from '../components/trackers/CreateTrackerModal'
import { Skeleton } from '../components/ui/Skeleton'
import { TiltCard } from '../components/ui/TiltCard'
import { Button } from '../components/ui/Button'
import { toast } from '../components/ui/Toast'
import { computeTrackerStats } from '../lib/streaks'
import { today, toDateKey } from '../lib/dateUtils'
import { toggleArchiveTracker } from '../lib/api'

// --- TRACKER CARD COMPONENT ---
function TrackerCard({ tracker, onDeleteClick, onEditClick, onArchiveClick, onDuplicateClick }) {
  const { completedDates, loading, toggleDate } = useCompletions(tracker.id)
  const [showMenu, setShowMenu] = useState(false)
  const menuBtnRef = useRef(null)

  const now = today()
  const todayKey = toDateKey(now)
  const isTodayCompleted = completedDates.includes(todayKey)
  const stats = computeTrackerStats(completedDates, now.getFullYear(), now.getMonth())
  const progressPercent = Math.min(100, Math.round((stats.month.count / stats.month.daysInMonth) * 100))

  const handleQuickMark = async (e) => {
    e.preventDefault()
    await toggleDate(todayKey)
  }

  const getMenuPosition = () => {
    if (!menuBtnRef.current) return { top: 0, left: 0 }
    const rect = menuBtnRef.current.getBoundingClientRect()
    return { top: rect.bottom + 8, left: rect.right - 144 }
  }

  if (loading) return <Skeleton className="h-[180px] w-full" />

  return (
    <TiltCard className={`h-full group ${tracker.archived_at ? 'opacity-50' : ''}`}>
      <div className="card p-5 h-full flex flex-col relative transition-all duration-300 group-hover:border-white/30 bg-white/5">

        <div className="flex justify-between items-start mb-3 relative z-10">
          <Link to={`/tracker/${tracker.id}`} className="flex-1 pr-4">
            <h3 className="font-display text-lg font-semibold text-white transition-colors truncate">
              {tracker.title}
            </h3>
            <p className="text-xs text-white/50 mt-1 line-clamp-1">{tracker.description || 'No description'}</p>
          </Link>

          <div className="relative">
            <button
              ref={menuBtnRef}
              onClick={(e) => { e.preventDefault(); setShowMenu(!showMenu); }}
              className="text-white/50 hover:text-white p-1 rounded-md relative z-20 transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-auto pt-6 flex items-end justify-between relative z-10">
          <div className="grid grid-cols-2 gap-4 flex-1">
            <div>
              <div className="flex items-center text-[10px] uppercase tracking-wider text-white/50 mb-1 gap-1 font-medium">
                <Flame className="w-3 h-3" /> Streak
              </div>
              <div className="font-display font-medium text-white">{stats.current} days</div>
            </div>
            <div>
              <div className="flex items-center text-[10px] uppercase tracking-wider text-white/50 mb-1 gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3" /> Month
              </div>
              <div className="font-display font-medium text-white">{stats.month.count} days</div>
            </div>
          </div>

          <button
            onClick={handleQuickMark}
            disabled={!!tracker.archived_at}
            title={tracker.archived_at ? "Archived" : isTodayCompleted ? "Unmark today" : "Mark today as complete"}
            className={`
              ml-4 p-2.5 rounded-xl border transition-all duration-300 relative z-[1]
              ${tracker.archived_at ? 'bg-black/20 border-transparent text-white/20' :
                isTodayCompleted
                ? 'bg-[#F5B841] border-[#F5B841] text-[#080808] shadow-[0_0_20px_rgba(245,184,65,0.4)]'
                : 'bg-white/10 border-white/20 text-white/50 hover:text-white hover:border-white/50'}
            `}
          >
            <Check className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 relative z-10">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-white/50 uppercase tracking-wider font-medium">Progress</span>
            <span className="text-[10px] text-[#F5B841] font-medium">{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#D98A1C] to-[#F5B841] rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(245,184,65,0.4)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-[90]" onClick={(e) => { e.preventDefault(); setShowMenu(false); }} />
              <motion.div
                initial={{ opacity: 0, y: -5, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{ ...getMenuPosition(), position: 'fixed' }}
                className="w-36 bg-[#0E0E10]/95 backdrop-blur-xl border border-[rgba(217,138,28,0.2)] rounded-lg shadow-2xl z-[100] py-1"
              >
                <button
                  onClick={() => { onEditClick(tracker); setShowMenu(false) }}
                  className="w-full text-left px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-[#F5B841] flex items-center gap-2 transition-colors"
                >
                  <Pencil className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => { onDuplicateClick(tracker); setShowMenu(false) }}
                  className="w-full text-left px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-[#F5B841] flex items-center gap-2 transition-colors"
                >
                  <Copy className="w-4 h-4" /> Duplicate
                </button>
                <button
                  onClick={() => { onArchiveClick(tracker); setShowMenu(false) }}
                  className="w-full text-left px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-[#F5B841] flex items-center gap-2 transition-colors"
                >
                  {tracker.archived_at ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                  {tracker.archived_at ? 'Restore' : 'Archive'}
                </button>
                <button
                  onClick={() => { onDeleteClick(tracker); setShowMenu(false) }}
                  className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 border-t border-white/10 transition-colors"
                >
                  <Trash className="w-4 h-4" /> Delete
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </TiltCard>
  )
}

// --- CUSTOM EMPTY STATE ---
function CustomEmptyState({ title, description, action }) {
  return (
    <div className="card p-12 flex flex-col items-center justify-center text-center border-dashed border-white/20 bg-white/5">
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(245,184,65,0.1)]">
        <FolderOpen className="w-8 h-8 text-[#F5B841]" />
      </div>
      <h3 className="text-lg font-display font-medium text-white mb-2">{title}</h3>
      <p className="text-sm text-white/50 max-w-sm mb-6">{description}</p>
      {action}
    </div>
  )
}

// --- MAIN PAGE ---
export default function MyTracks() {
  const { trackers, loading, addTracker, editTracker, removeTracker, refresh } = useTrackers()

  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [filter, setFilter] = useState('active')

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [trackerToEdit, setTrackerToEdit] = useState(null)
  const [trackerToDelete, setTrackerToDelete] = useState(null)

  // Listen for the "+" button click from the Floating Nav
  useEffect(() => {
    const handleOpenModal = () => setIsCreateOpen(true)
    window.addEventListener('open-create-tracker', handleOpenModal)
    return () => window.removeEventListener('open-create-tracker', handleOpenModal)
  }, [])

  // Sorting and Filtering Logic
  const filteredTracks = useMemo(() => {
    let result = [...trackers]

    if (filter === 'active') result = result.filter(t => !t.archived_at)
    if (filter === 'archived') result = result.filter(t => t.archived_at)

    if (search) {
      result = result.filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
    }

    result.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at)
      if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at)
      if (sortBy === 'a-z') return a.title.localeCompare(b.title)
      return 0
    })

    return result
  }, [trackers, filter, search, sortBy])

  // Actions
  const handleCreate = async (title, description) => {
    try { await addTracker(title, description); toast('Tracker created!') }
    catch (err) { toast(err.message, 'error') }
  }
  const handleEdit = async (id, title, description) => {
    try { await editTracker(id, title, description); toast('Tracker updated.') }
    catch (err) { toast(err.message, 'error') }
  }
  const handleDeleteConfirm = async () => {
    try { await removeTracker(trackerToDelete.id); toast('Tracker deleted.') }
    catch (err) { toast(err.message, 'error') }
    finally { setTrackerToDelete(null) }
  }
  const handleArchive = async (tracker) => {
    try {
      await toggleArchiveTracker(tracker.id, !tracker.archived_at)
      toast(tracker.archived_at ? 'Tracker restored.' : 'Tracker archived.')
      refresh()
    } catch (err) {
      toast(err.message, 'error')
    }
  }
  const handleDuplicate = async (tracker) => {
    try {
      await addTracker(`${tracker.title} (Copy)`, tracker.description)
      toast('Tracker duplicated!')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto pb-32" data-tour="tracks-section">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">My Tracks</h1>
        <p className="text-white/50 text-sm font-light">Manage, organize, and archive your personal trackers.</p>
      </div>

      {/* Toolbar (Search, Sort, Filter) */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1" data-tour="tracks-search">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search trackers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#F5B841] transition-colors"
          />
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 md:flex-none">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full md:w-auto appearance-none bg-white/5 border border-white/10 rounded-xl pl-10 pr-8 py-3 text-sm text-white focus:outline-none focus:border-[#F5B841] cursor-pointer"
            >
              <option value="newest" className="bg-[#0E0E10]">Newest</option>
              <option value="oldest" className="bg-[#0E0E10]">Oldest</option>
              <option value="a-z" className="bg-[#0E0E10]">A - Z</option>
            </select>
          </div>

          <div className="flex bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <button onClick={() => setFilter('active')} className={`px-4 py-3 text-sm transition ${filter === 'active' ? 'bg-gradient-to-r from-[#D98A1C] to-[#F5B841] text-[#080808] font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>Active</button>
            <button onClick={() => setFilter('archived')} className={`px-4 py-3 text-sm transition ${filter === 'archived' ? 'bg-gradient-to-r from-[#D98A1C] to-[#F5B841] text-[#080808] font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>Archived</button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-[180px] w-full" />
          <Skeleton className="h-[180px] w-full" />
          <Skeleton className="h-[180px] w-full" />
        </div>
      ) : filteredTracks.length === 0 ? (
        <CustomEmptyState
          title={search ? "No results found" : filter === 'archived' ? "No archived tracks" : "No tracks yet"}
          description={search ? "Try adjusting your search terms." : "Create a tracker to get started."}
          action={
            !search && filter === 'active' && (
              <div data-tour="tracks-create-btn">
                <Button onClick={() => setIsCreateOpen(true)}>Create Tracker</Button>
              </div>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTracks.map((tracker) => (
            <TrackerCard
              key={tracker.id}
              tracker={tracker}
              onDeleteClick={setTrackerToDelete}
              onEditClick={setTrackerToEdit}
              onArchiveClick={handleArchive}
              onDuplicateClick={handleDuplicate}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateTrackerModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={handleCreate} />
      <EditTrackerModal isOpen={!!trackerToEdit} onClose={() => setTrackerToEdit(null)} onUpdate={handleEdit} tracker={trackerToEdit} />
      <DeleteConfirmModal isOpen={!!trackerToDelete} onClose={() => setTrackerToDelete(null)} onConfirm={handleDeleteConfirm} trackerTitle={trackerToDelete?.title} />
    </div>
  )
}
