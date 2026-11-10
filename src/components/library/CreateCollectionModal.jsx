import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { 
  Dumbbell, BookOpen, Brain, Sun, Briefcase, 
  Heart, Code, Music, Palette, Target 
} from 'lucide-react'

const ICONS = [
  { id: 'Dumbbell', icon: Dumbbell },
  { id: 'BookOpen', icon: BookOpen },
  { id: 'Brain', icon: Brain },
  { id: 'Sun', icon: Sun },
  { id: 'Briefcase', icon: Briefcase },
  { id: 'Heart', icon: Heart },
  { id: 'Code', icon: Code },
  { id: 'Music', icon: Music },
  { id: 'Palette', icon: Palette },
  { id: 'Target', icon: Target },
]

export function CreateCollectionModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('Target')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    await onCreate(name, description, selectedIcon)
    setName('')
    setDescription('')
    setLoading(false)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Collection">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Collection Name</label>
          <input
            type="text"
            autoFocus
            required
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c]"
            placeholder="e.g., Fitness, Learning"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Description (Optional)</label>
          <textarea
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c] resize-none h-20"
            placeholder="What is this collection for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Choose an Icon</label>
          <div className="grid grid-cols-5 gap-2">
            {ICONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIcon(item.id)}
                className={`flex items-center justify-center p-3 rounded-xl border transition-all ${
                  selectedIcon === item.id 
                    ? 'bg-[#ff5c7c]/20 border-[#ff5c7c] text-[#ff5c7c]' 
                    : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                }`}
              >
                <item.icon className="w-5 h-5" />
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 pt-4 border-t border-white/10 mt-6">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading || !name.trim()}>
            {loading ? 'Creating...' : 'Create Collection'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}