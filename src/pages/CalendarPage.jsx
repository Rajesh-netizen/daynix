import { useState, useEffect } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { format } from 'date-fns'
import { Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import useAuth from '../hooks/useAuth'
import { toast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'

export default function CalendarPage() {
  const { user } = useAuth()
  const [date, setDate] = useState(new Date())
  const [events, setEvents] = useState([])
  const [newEventTitle, setNewEventTitle] = useState('')

  // Fetch events from Supabase
  const fetchEvents = async () => {
    if (!user) return
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })
    
    if (data) setEvents(data)
  }

  useEffect(() => {
    fetchEvents()
  }, [user])

  // Add Event
  const handleAddEvent = async (e) => {
    e.preventDefault()
    if (!newEventTitle.trim()) return

    const dateStr = format(date, 'yyyy-MM-dd')
    const { error } = await supabase
      .from('events')
      .insert([{ user_id: user.id, title: newEventTitle, date: dateStr }])

    if (error) {
      toast(error.message, 'error')
    } else {
      setNewEventTitle('')
      fetchEvents()
      toast('Event added!')
    }
  }

  // Delete Event
  const handleDeleteEvent = async (id) => {
    await supabase.from('events').delete().eq('id', id)
    fetchEvents()
  }

  // Filter events for the selected date
  const selectedDateStr = format(date, 'yyyy-MM-dd')
  const selectedEvents = events.filter(e => e.date === selectedDateStr)

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto pb-32">
      
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">My Calendar</h1>
        <p className="text-white/50 text-sm font-light">Plan your days and track custom events.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Side: The Calendar */}
        <div className="card p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl">
          {/* Custom CSS overrides for react-calendar to match dark theme */}
          <style>{`
            .react-calendar { width: 100%; background: transparent; border: none; font-family: inherit; color: white; }
            .react-calendar__navigation button { color: white; font-weight: bold; border-radius: 8px; }
            .react-calendar__navigation button:hover { background: rgba(255,255,255,0.1); }
            .react-calendar__month-view__weekdays { color: rgba(255,255,255,0.5); font-size: 0.75rem; text-transform: uppercase; }
            
            /* Normal days */
            .react-calendar__tile { color: rgba(255,255,255,0.8); padding: 1rem 0.5rem; border-radius: 12px; transition: all 0.2s; }
            .react-calendar__tile:hover { background: rgba(255,255,255,0.1); }
            
            /* Today's Date (Unselected) */
            .react-calendar__tile--now { background: rgba(255,92,124,0.2); color: #ff5c7c; font-weight: bold; }
            
            /* Active/Selected Date */
            .react-calendar__tile--active { 
              background: #ff5c7c !important; 
              color: white !important; /* Forces text to be white */
              font-weight: bold; 
              box-shadow: 0 0 15px rgba(255,92,124,0.4); 
            }
            .react-calendar__tile--active:hover {
              background: #e8264a !important;
            }
            
            /* Override nested abbr tags that might cause color conflicts */
            .react-calendar__tile--active abbr { color: white !important; }

            .react-calendar__month-view__days__day--neighboringMonth { opacity: 0.3; }
          `}</style>
          <Calendar 
            onChange={setDate} 
            value={date} 
            className="rounded-xl"
          />
        </div>

        {/* Right Side: Events for Selected Date */}
        <div className="card p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl flex flex-col h-full">
          <h3 className="text-xl font-display font-bold text-white mb-1">
            {format(date, 'MMMM d, yyyy')}
          </h3>
          <p className="text-sm text-white/50 mb-6">Events for this day</p>

          {/* Add Event Form */}
          <form onSubmit={handleAddEvent} className="flex gap-2 mb-6">
            <input
              type="text"
              placeholder="Add an event or activity..."
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#ff5c7c]"
            />
            <Button type="submit" className="px-5">
              <Plus className="w-5 h-5" />
            </Button>
          </form>

          {/* List of Events */}
          <div className="space-y-3 flex-1 overflow-y-auto">
            {selectedEvents.length === 0 ? (
              <div className="text-center text-white/30 py-10 flex flex-col items-center">
                <CalendarIcon className="w-10 h-10 mb-3 opacity-50" />
                <p className="text-sm">No events planned for today.</p>
              </div>
            ) : (
              selectedEvents.map(event => (
                <div key={event.id} className="flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-xl group">
                  <span className="text-white text-sm font-medium">{event.title}</span>
                  <button 
                    onClick={() => handleDeleteEvent(event.id)}
                    className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  )
}