
import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  FolderOpen,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Layers,
  Sparkles
} from 'lucide-react'

import { useLibrary } from '../hooks/useLibrary'
import { useTrackers } from '../hooks/useTrackers'
import { useCompletions } from '../hooks/useCompletions'
import {
  addTrackerToCollection,
  removeTrackerFromCollection
} from '../lib/libraryApi'
import { monthlyProgress } from '../lib/streaks'
import { today } from '../lib/dateUtils'
import { Skeleton } from '../components/ui/Skeleton'
import { Button } from '../components/ui/Button'
import { toast } from '../components/ui/Toast'

// ==========================================
// TRACKER MONTHLY PROGRESS
// ==========================================

function TrackerProgress({ tracker, onProgress }) {
  const {
    completedDates,
    loading,
    error
  } = useCompletions(tracker.id)

  const now = today()

  const progress = monthlyProgress(
    completedDates,
    now.getFullYear(),
    now.getMonth()
  )

  useEffect(() => {
    if (!loading) {
      onProgress(
        tracker.id,
        error ? 0 : progress.percentage
      )
    }
  }, [
    tracker.id,
    progress.percentage,
    loading,
    error,
    onProgress
  ])

  return null
}

// ==========================================
// MAIN LIBRARY DETAIL
// ==========================================

export default function LibraryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    collections,
    loading: collectionsLoading
  } = useLibrary()

  const {
    trackers,
    loading: trackersLoading,
    addTracker
  } = useTrackers()

  const [selectedIds, setSelectedIds] = useState([])
  const [selectedTracker, setSelectedTracker] = useState('')
  const [progressById, setProgressById] = useState({})

  const [updating, setUpdating] = useState(false)
  const [creating, setCreating] = useState(false)
  const [initialized, setInitialized] = useState(false)

  const [newTrackTitle, setNewTrackTitle] = useState('')
  const [newTrackDescription, setNewTrackDescription] = useState('')

  // Reference for Floating Navigation + button
  const createTrackSectionRef = useRef(null)
  const createTrackInputRef = useRef(null)
  const focusTimeoutRef = useRef(null)

  const collection = collections.find(
    (item) => String(item.id) === String(id)
  )

  // ==========================================
  // FLOATING NAVIGATION + BUTTON
  // ==========================================

  useEffect(() => {
    const handleOpenCreateTrack = () => {
      if (!createTrackSectionRef.current) return

      // Smoothly scroll to Create New Track
      createTrackSectionRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })

      // Focus the input after the scroll begins
      if (focusTimeoutRef.current) {
        window.clearTimeout(focusTimeoutRef.current)
      }

      focusTimeoutRef.current = window.setTimeout(() => {
        createTrackInputRef.current?.focus({
          preventScroll: true
        })
      }, 450)
    }

    window.addEventListener(
      'open-create-tracker',
      handleOpenCreateTrack
    )

    return () => {
      window.removeEventListener(
        'open-create-tracker',
        handleOpenCreateTrack
      )

      if (focusTimeoutRef.current) {
        window.clearTimeout(focusTimeoutRef.current)
      }
    }
  }, [])

  // ==========================================
  // INITIALIZE COLLECTION
  // ==========================================

  useEffect(() => {
    if (collectionsLoading) return

    if (!collection) {
      setInitialized(true)
      return
    }

    const ids = (collection.collection_trackers || [])
      .map((item) => String(item.tracker_id))

    setSelectedIds(ids)
    setProgressById({})
    setInitialized(true)
  }, [collectionsLoading, collection])

  // ==========================================
  // COLLECTION TRACKERS
  // ==========================================

  const collectionTrackers = useMemo(() => {
    return trackers.filter((tracker) =>
      selectedIds.includes(String(tracker.id))
    )
  }, [trackers, selectedIds])

  const availableTrackers = useMemo(() => {
    return trackers.filter((tracker) =>
      !selectedIds.includes(String(tracker.id))
    )
  }, [trackers, selectedIds])

  // ==========================================
  // PROGRESS CALCULATION
  // ==========================================

  const handleProgress = useCallback((trackerId, percentage) => {
    setProgressById((previous) => {
      if (previous[trackerId] === percentage) return previous

      return {
        ...previous,
        [trackerId]: percentage
      }
    })
  }, [])

  const allProgressLoaded =
    collectionTrackers.length === 0 ||
    collectionTrackers.every((tracker) =>
      Object.prototype.hasOwnProperty.call(
        progressById,
        tracker.id
      )
    )

  const overallProgress = useMemo(() => {
    if (collectionTrackers.length === 0) return 0

    const total = collectionTrackers.reduce(
      (sum, tracker) => sum + (progressById[tracker.id] || 0),
      0
    )

    return Math.round(total / collectionTrackers.length)
  }, [collectionTrackers, progressById])

  // ==========================================
  // OPEN TRACKER
  // ==========================================

  const openTracker = (trackerId) => {
    navigate(`/tracker/${trackerId}`)
  }

  const handleCardKeyDown = (event, trackerId) => {
    if (event.target !== event.currentTarget) return

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openTracker(trackerId)
    }
  }

  // ==========================================
  // ADD EXISTING TRACKER
  // ==========================================

  const handleAddTracker = async () => {
    if (!selectedTracker || updating) return

    const tracker = availableTrackers.find(
      (item) => String(item.id) === String(selectedTracker)
    )

    if (!tracker) return

    setUpdating(true)

    try {
      await addTrackerToCollection(id, tracker.id)

      setSelectedIds((previous) => [
        ...previous,
        String(tracker.id)
      ])

      setSelectedTracker('')
      toast('Track added to collection!')
    } catch (error) {
      console.error('Add existing tracker error:', error)
      toast(error.message || 'Could not add track.', 'error')
    } finally {
      setUpdating(false)
    }
  }

  // ==========================================
  // CREATE NEW TRACKER
  // ==========================================

  const handleCreateTrack = async (event) => {
    event.preventDefault()

    const title = newTrackTitle.trim()
    const description = newTrackDescription.trim()

    if (!title) {
      toast('Please enter a track name.', 'error')
      return
    }

    if (creating) return

    setCreating(true)

    let createdTracker = null

    try {
      createdTracker = await addTracker(title, description)

      await addTrackerToCollection(id, createdTracker.id)

      setSelectedIds((previous) => [
        ...previous,
        String(createdTracker.id)
      ])

      setNewTrackTitle('')
      setNewTrackDescription('')

      toast('New track created and added to collection!')
    } catch (error) {
      console.error('Create track error:', error)

      if (createdTracker) {
        toast(
          'Track was created, but could not be linked to this collection. You can add it using Add Existing Track.',
          'error'
        )
      } else {
        toast(error.message || 'Could not create track.', 'error')
      }
    } finally {
      setCreating(false)
    }
  }

  // ==========================================
  // REMOVE TRACKER FROM COLLECTION
  // ==========================================

  const handleRemoveTracker = async (event, trackerId) => {
    event.stopPropagation()

    if (updating) return

    if (!window.confirm(
      'Remove this track from the collection? Your tracker and its completion history will remain safe.'
    )) {
      return
    }

    setUpdating(true)

    try {
      await removeTrackerFromCollection(id, trackerId)

      setSelectedIds((previous) =>
        previous.filter((item) => item !== String(trackerId))
      )

      setProgressById((previous) => {
        const next = { ...previous }
        delete next[trackerId]
        return next
      })

      toast('Track removed from collection.')
    } catch (error) {
      console.error('Remove tracker error:', error)
      toast(error.message || 'Could not remove track.', 'error')
    } finally {
      setUpdating(false)
    }
  }

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (collectionsLoading || trackersLoading || !initialized) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-5">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  }

  // ==========================================
  // COLLECTION NOT FOUND
  // ==========================================

  if (!collection) {
    return (
      <div className="p-8 text-center mt-20">
        <FolderOpen className="w-12 h-12 text-white/30 mx-auto mb-4" />

        <h2 className="text-xl text-white font-semibold">
          Collection not found
        </h2>

        <Link
          to="/library"
          className="inline-block mt-4 text-[#F5B841] hover:underline"
        >
          Back to Library
        </Link>
      </div>
    )
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="w-full max-w-5xl mx-auto min-w-0 px-4 md:px-8 py-5 md:py-8 pb-32 space-y-7">

      {/* Progress loaders */}
      {collectionTrackers.map((tracker) => (
        <TrackerProgress
          key={tracker.id}
          tracker={tracker}
          onProgress={handleProgress}
        />
      ))}

      {/* Back navigation */}
      <Link
        to="/library"
        className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Library
      </Link>

      {/* ======================================
          COLLECTION OVERVIEW
      ====================================== */}

      <section className="card p-5 sm:p-7 bg-white/5 border border-white/10">

        <div className="flex items-start gap-4">

          <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#F5B841]/10 border border-[#D98A1C]/20 flex items-center justify-center">
            <FolderOpen className="w-7 h-7 text-[#F5B841]" />
          </div>

          <div className="min-w-0 flex-1">

            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
              {collection.name}
            </h1>

            <p className="text-sm text-white/50 mt-1">
              {collection.description || 'Your personal tracker collection'}
            </p>

            <p className="text-xs text-white/40 mt-3">
              {collectionTrackers.length}{' '}
              {collectionTrackers.length === 1 ? 'track' : 'tracks'} in this collection
            </p>

          </div>
        </div>

        {/* Overall monthly progress */}
        <div className="mt-7">

          <div className="flex justify-between items-end mb-3">

            <div>
              <p className="text-xs uppercase tracking-wider text-white/40 font-medium">
                Overall monthly completion
              </p>

              <p className="text-3xl font-bold text-[#F5B841] mt-1 tabular-nums">
                {allProgressLoaded ? `${overallProgress}%` : '...'}
              </p>
            </div>

            <span className="text-xs text-white/40">
              {collectionTrackers.length} tracks
            </span>

          </div>

          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D98A1C] to-[#F5B841] transition-all duration-500"
              style={{
                width: `${allProgressLoaded ? overallProgress : 0}%`
              }}
            />
          </div>

          <p className="text-xs text-white/35 mt-2">
            Average progress of all tracks this month
          </p>

        </div>
      </section>

      {/* ======================================
          TRACK MANAGEMENT
      ====================================== */}

      <div
        ref={createTrackSectionRef}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch scroll-mt-24"
      >

        {/* Create New Track */}
        <section className="card p-4 sm:p-5 bg-white/5 border border-white/10 flex flex-col">

          <div className="flex items-center gap-3 mb-4">

            <div className="w-9 h-9 shrink-0 rounded-xl bg-[#F5B841]/10 border border-[#D98A1C]/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#F5B841]" />
            </div>

            <div className="min-w-0">
              <h2 className="text-white font-semibold text-sm sm:text-base">
                Create New Track
              </h2>

              <p className="text-xs text-white/40 mt-0.5">
                Create a track in this collection.
              </p>
            </div>

          </div>

          <form
            onSubmit={handleCreateTrack}
            className="flex flex-col flex-1 gap-3"
          >

            <input
              ref={createTrackInputRef}
              type="text"
              value={newTrackTitle}
              onChange={(event) => setNewTrackTitle(event.target.value)}
              placeholder="Track name"
              maxLength={80}
              required
              className="w-full min-w-0 bg-[#0E0E10] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#F5B841] transition-colors"
            />

            <textarea
              value={newTrackDescription}
              onChange={(event) => setNewTrackDescription(event.target.value)}
              placeholder="Description (optional)"
              rows={2}
              maxLength={250}
              className="w-full min-w-0 resize-none bg-[#0E0E10] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#F5B841] transition-colors"
            />

            <div className="flex justify-end mt-auto pt-1">
              <Button
                type="submit"
                disabled={!newTrackTitle.trim() || creating}
                className="flex items-center justify-center gap-2"
              >
                <Plus size={15} />
                {creating ? 'Creating...' : 'Create Track'}
              </Button>
            </div>

          </form>
        </section>

        {/* Add Existing Track */}
        <section className="card p-4 sm:p-5 bg-white/5 border border-white/10 flex flex-col">

          <div className="flex items-center gap-3 mb-4">

            <div className="w-9 h-9 shrink-0 rounded-xl bg-[#F5B841]/10 border border-[#D98A1C]/20 flex items-center justify-center">
              <Layers className="w-4 h-4 text-[#F5B841]" />
            </div>

            <div className="min-w-0">
              <h2 className="text-white font-semibold text-sm sm:text-base">
                Add Existing Track
              </h2>

              <p className="text-xs text-white/40 mt-0.5">
                Add a previously created track.
              </p>
            </div>

          </div>

          <div className="flex flex-col flex-1 gap-3">

            {availableTrackers.length === 0 ? (
              <p className="text-sm text-white/40 flex-1">
                No other existing trackers available.
              </p>
            ) : (
              <>
                <select
                  value={selectedTracker}
                  onChange={(event) => setSelectedTracker(event.target.value)}
                  className="w-full min-w-0 bg-[#0E0E10] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#F5B841]"
                >
                  <option value="">Choose an existing track</option>

                  {availableTrackers.map((tracker) => (
                    <option key={tracker.id} value={tracker.id}>
                      {tracker.title}
                    </option>
                  ))}
                </select>

                <div className="flex justify-end mt-auto pt-1">
                  <Button
                    type="button"
                    onClick={handleAddTracker}
                    disabled={!selectedTracker || updating}
                    className="flex items-center justify-center gap-2"
                  >
                    <Plus size={15} />
                    {updating ? 'Adding...' : 'Add Track'}
                  </Button>
                </div>
              </>
            )}

          </div>
        </section>
      </div>

      {/* ======================================
          INCLUDED TRACKS
      ====================================== */}

      <section>

        <div className="flex items-center justify-between mb-4">

          <h2 className="text-lg font-display font-semibold text-white">
            Included Tracks
          </h2>

          <span className="text-xs text-white/40">
            {collectionTrackers.length} total
          </span>

        </div>

        {collectionTrackers.length === 0 ? (

          <div className="card p-10 text-center bg-white/5 border border-dashed border-white/15">

            <FolderOpen className="w-10 h-10 mx-auto text-white/25 mb-3" />

            <h3 className="text-white font-medium">
              No tracks in this collection yet
            </h3>

            <p className="text-sm text-white/40 mt-2">
              Create a new track or add an existing one to get started.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

            {collectionTrackers.map((tracker) => {

              const isProgressReady =
                Object.prototype.hasOwnProperty.call(
                  progressById,
                  tracker.id
                )

              const percentage = progressById[tracker.id] || 0

              return (

                <div
                  key={tracker.id}
                  role="link"
                  tabIndex={0}
                  aria-label={`Open tracker ${tracker.title}`}
                  onClick={() => openTracker(tracker.id)}
                  onKeyDown={(event) => handleCardKeyDown(event, tracker.id)}
                  className="
                    group relative
                    min-w-0
                    min-h-[155px]
                    card
                    p-4
                    bg-white/5
                    border border-white/10
                    rounded-2xl
                    cursor-pointer
                    transition-all duration-300
                    hover:bg-white/[0.075]
                    hover:border-[#F5B841]/30
                    hover:-translate-y-1
                    hover:shadow-[0_8px_28px_rgba(217,138,28,0.12)]
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#F5B841]
                  "
                >

                  {/* Card header */}
                  <div className="flex items-start justify-between gap-2">

                    <div className="w-10 h-10 shrink-0 rounded-xl bg-[#F5B841]/10 border border-[#D98A1C]/15 flex items-center justify-center group-hover:bg-[#F5B841]/15 transition-colors">
                      <CheckCircle2 className="w-5 h-5 text-[#F5B841]" />
                    </div>

                    <div className="flex items-center gap-1">

                      <span
                        className="p-2 text-white/30 group-hover:text-[#F5B841] transition-colors"
                        title="Open tracker"
                        aria-hidden="true"
                      >
                        <ExternalLink size={16} />
                      </span>

                      <button
                        type="button"
                        onClick={(event) => handleRemoveTracker(event, tracker.id)}
                        onKeyDown={(event) => event.stopPropagation()}
                        disabled={updating}
                        title="Remove from collection"
                        aria-label={`Remove ${tracker.title} from collection`}
                        className="
                          p-2
                          rounded-lg
                          text-white/30
                          hover:text-red-400
                          hover:bg-red-400/10
                          transition-colors
                          disabled:opacity-40
                        "
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </div>

                  {/* Tracker information */}
                  <div className="mt-3 min-w-0">

                    <h3 className="text-sm font-semibold text-white truncate group-hover:text-[#F5B841] transition-colors">
                      {tracker.title}
                    </h3>

                    <p className="text-xs text-white/40 mt-1 truncate">
                      {tracker.description || 'No description'}
                    </p>

                  </div>

                  {/* Progress */}
                  <div className="mt-4">

                    <div className="flex items-center gap-2">

                      <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">

                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D98A1C] to-[#F5B841] transition-all duration-500"
                          style={{
                            width: `${isProgressReady ? percentage : 0}%`
                          }}
                        />

                      </div>

                      <span className="text-[11px] font-medium text-[#F5B841] tabular-nums shrink-0">
                        {isProgressReady ? `${percentage}%` : '...'}
                      </span>

                    </div>

                  </div>

                </div>
              )
            })}

          </div>
        )}

      </section>

    </div>
  )
}
