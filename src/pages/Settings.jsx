import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { toast } from '../components/ui/Toast'

export default function Settings() {
  const { user } = useAuth()
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    async function getProfile() {
      if (!user) return
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single()
      
      if (data) setUsername(data.username)
      setFetching(false)
    }
    getProfile()
  }, [user])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase
      .from('profiles')
      .update({ username })
      .eq('id', user.id)

    if (error) {
      toast(error.message, 'error')
    } else {
      toast('Profile updated successfully!')
    }
    setLoading(false)
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-display font-bold text-white mb-2">Settings</h1>
      <p className="text-ink-400 text-sm mb-8">Manage your account preferences.</p>

      <div className="card p-6 md:p-8">
        <h2 className="text-lg font-display font-semibold text-white mb-6">Profile Information</h2>
        
        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="label">Email Address</label>
            <input
              type="email"
              disabled
              className="input opacity-50 cursor-not-allowed"
              value={user?.email || ''}
            />
            <p className="text-xs text-ink-500 mt-2">Email cannot be changed.</p>
          </div>

          <div>
            <label className="label">Username</label>
            <input
              type="text"
              required
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your_username"
              maxLength={32}
              disabled={fetching}
            />
          </div>

          <div className="pt-4 border-t border-ink-800 flex justify-end">
            <Button type="submit" disabled={loading || fetching}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}