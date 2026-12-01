
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  UserRound,
  Check,
  X,
  Users,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'

export default function FriendRequests() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadRequests = useCallback(async () => {
    if (!user) return

    setLoading(true)
    setError('')

    const { data, error: rpcError } = await supabase.rpc(
      'daynix_incoming_friend_requests'
    )

    if (rpcError) {
      console.error('Could not load friend requests:', rpcError)
      setError(rpcError.message || 'Could not load friend requests.')
      setRequests([])
    } else {
      setRequests(data || [])
    }

    setLoading(false)
  }, [user])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  const handleResponse = async (request, response) => {
    if (!user || processingId) return

    setProcessingId(request.id)
    setError('')
    setMessage('')

    try {
      const { data, error: updateError } = await supabase
        .from('friendships')
        .update({ status: response })
        .eq('id', request.id)
        .eq('addressee_id', user.id)
        .eq('status', 'pending')
        .select('id')

      if (updateError) throw updateError

      if (!data?.length) {
        throw new Error(
          'This request may already have been handled. Refresh and try again.'
        )
      }

      setRequests((previous) =>
        previous.filter((item) => item.id !== request.id)
      )

      setMessage(
        response === 'accepted'
          ? `You and ${request.username || 'this user'} are now friends!`
          : 'Friend request rejected.'
      )
    } catch (err) {
      console.error('Could not update friend request:', err)
      setError(err.message || 'Could not update this request.')
    } finally {
      setProcessingId(null)
    }
  }

  const getInitial = (name) =>
    name?.charAt(0)?.toUpperCase() || '?'

  return (
    <div className="min-h-screen w-full bg-[#0a0104] text-white px-4 sm:px-6 py-6 pb-32">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              aria-label="Back to dashboard"
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                Friend Requests
              </h1>
              <p className="text-xs sm:text-sm text-white/40 mt-1">
                Manage people who want to connect with you
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            aria-label="Refresh requests"
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 text-white/60 hover:text-white transition"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
          </button>
        </div>

        {/* Status messages */}
        {error && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            <p>{message}</p>
          </div>
        )}

        {/* Section heading */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-lg">
              Incoming requests
            </h2>
            <p className="text-xs text-white/40 mt-1">
              Accept requests to add people to your friends list.
            </p>
          </div>

          {!loading && (
            <span className="text-xs text-[#ff8ca5] bg-[#ff5c7c]/10 border border-[#ff5c7c]/20 px-3 py-1.5 rounded-full">
              {requests.length} pending
            </span>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 rounded-2xl bg-white/[0.04] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Request cards */}
        {!loading && requests.length > 0 && (
          <div className="space-y-3">
            {requests.map((request) => {
              const isProcessing = processingId === request.id

              return (
                <div
                  key={request.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-white/[0.035] border border-white/10 hover:border-[#ff5c7c]/25 transition-all"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 shrink-0 rounded-full overflow-hidden bg-[#ff5c7c]/15 border border-[#ff5c7c]/20 flex items-center justify-center">
                    {request.avatar_url ? (
                      <img
                        src={request.avatar_url}
                        alt={request.username || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#ff8ca5]">
                        {getInitial(request.username)}
                      </span>
                    )}
                  </div>

                  {/* User information */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {request.username || 'DAYNIX User'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-white/40">
                      <span>Level {request.level || 1}</span>
                      <span>·</span>
                      <span>{request.xp_total || 0} XP</span>
                      <span>·</span>
                      <span>{request.trophy_count || 0} trophies</span>
                    </div>

                    <p className="text-[11px] text-white/30 mt-1">
                      Wants to be your friend
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      disabled={!!processingId}
                      onClick={() => handleResponse(request, 'accepted')}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff5c7c] hover:bg-[#ff7795] text-white text-xs font-semibold transition disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Check size={15} />
                      )}
                      Accept
                    </button>

                    <button
                      type="button"
                      disabled={!!processingId}
                      onClick={() => handleResponse(request, 'rejected')}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/65 text-xs font-semibold transition disabled:opacity-50"
                    >
                      <X size={15} />
                      Reject
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && requests.length === 0 && !error && (
          <div className="text-center py-16 px-5 rounded-2xl border border-white/10 bg-white/[0.025]">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 bg-[#ff5c7c]/10 flex items-center justify-center">
              <Users size={27} className="text-[#ff8ca5]" />
            </div>

            <h3 className="font-semibold text-white/90">
              No pending requests
            </h3>

            <p className="text-sm text-white/40 mt-2 max-w-sm mx-auto">
              When someone sends you a friend request, it will appear here.
            </p>

            <button
              type="button"
              onClick={() => navigate('/find-friends')}
              className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ff5c7c] hover:bg-[#ff7795] text-white text-sm font-semibold transition"
            >
              <UserRound size={16} />
              Find Friends
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
