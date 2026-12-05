
import { useState, useEffect, useMemo } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Search,
  X,
  Clock,
  MapPin,
  Pencil,
  Trash2,
  CalendarDays,
  List,
  LayoutGrid,
  Sun,
  Loader2,
  Bell,
  Check,
  AlertCircle
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'

// ==========================================
// DATE HELPERS
// ==========================================

const toDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const parseDate = (value) => {
  if (!value) return new Date()

  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const addDays = (date, amount) => {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

const startOfWeek = (date) => {
  const result = new Date(date)
  result.setDate(result.getDate() - result.getDay())
  result.setHours(0, 0, 0, 0)
  return result
}

const formatTime = (time) => {
  if (!time) return ''

  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes)

  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit'
  })
}

const formatDate = (date) =>
  date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

const getEventColor = (event) => {
  if (event.color) return event.color

  const colors = {
    personal: '#F5B841',
    work: '#60A5FA',
    study: '#A78BFA',
    health: '#34D399',
    fitness: '#FB923C',
    social: '#F472B6',
    other: '#94A3B8'
  }

  return colors[event.category] || colors.personal
}

const isEventOnDate = (event, dateKey) => {
  const start = event.date
  const end = event.end_date || event.date

  return dateKey >= start && dateKey <= end
}

// ==========================================
// CONSTANTS
// ==========================================

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const CATEGORIES = [
  { value: 'personal', label: 'Personal', color: '#F5B841' },
  { value: 'work', label: 'Work', color: '#60A5FA' },
  { value: 'study', label: 'Study', color: '#A78BFA' },
  { value: 'health', label: 'Health', color: '#34D399' },
  { value: 'fitness', label: 'Fitness', color: '#FB923C' },
  { value: 'social', label: 'Social', color: '#F472B6' },
  { value: 'other', label: 'Other', color: '#94A3B8' }
]

const EMPTY_FORM = {
  title: '',
  description: '',
  date: toDateKey(new Date()),
  end_date: '',
  start_time: '09:00',
  end_time: '10:00',
  all_day: false,
  category: 'personal',
  color: '#F5B841',
  location: '',
  reminder_minutes: '',
  recurrence: 'none',
  recurrence_until: ''
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function CalendarPage() {
  const [view, setView] = useState('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  const todayKey = toDateKey(new Date())

  // ========================================
  // LOAD EVENTS
  // ========================================

  const loadEvents = async () => {
    setLoading(true)
    setError('')

    try {
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser()

      if (authError) throw authError

      if (!user) {
        setEvents([])
        setError('Please sign in to view your calendar.')
        return
      }

      const { data, error: fetchError } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true })

      if (fetchError) throw fetchError

      setEvents(data || [])
    } catch (err) {
      console.error('Calendar loading error:', err)
      setError(err.message || 'Unable to load calendar events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  // ========================================
  // EVENT FORM
  // ========================================

  const openCreateModal = (date = currentDate) => {
    setEditingEvent(null)

    setForm({
      ...EMPTY_FORM,
      date: toDateKey(date),
      end_date: '',
      recurrence_until: ''
    })

    setError('')
    setShowModal(true)
  }

  const openEditModal = (event) => {
    setEditingEvent(event)

    setForm({
      title: event.title || '',
      description: event.description || '',
      date: event.date,
      end_date: event.end_date || '',
      start_time: event.start_time?.slice(0, 5) || '09:00',
      end_time: event.end_time?.slice(0, 5) || '10:00',
      all_day: event.all_day || false,
      category: event.category || 'personal',
      color: event.color || getEventColor(event),
      location: event.location || '',
      reminder_minutes: event.reminder_minutes ?? '',
      recurrence: event.recurrence || 'none',
      recurrence_until: event.recurrence_until || ''
    })

    setError('')
    setShowModal(true)
  }

  const handleFormChange = (field, value) => {
    setForm((previous) => {
      const updated = {
        ...previous,
        [field]: value
      }

      if (field === 'category') {
        const category = CATEGORIES.find(
          (item) => item.value === value
        )

        if (category) updated.color = category.color
      }

      return updated
    })
  }

  const handleSaveEvent = async (e) => {
    e.preventDefault()

    if (!form.title.trim()) {
      setError('Please enter an event title.')
      return
    }

    if (!form.date) {
      setError('Please select an event date.')
      return
    }

    if (form.end_date && form.end_date < form.date) {
      setError('The end date cannot be before the start date.')
      return
    }

    if (
      !form.all_day &&
      form.start_time &&
      form.end_time &&
      !form.end_date &&
      form.end_time <= form.start_time
    ) {
      setError('The end time must be later than the start time.')
      return
    }

    if (
      form.reminder_minutes !== '' &&
      Number(form.reminder_minutes) < 0
    ) {
      setError('Reminder time cannot be negative.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) throw new Error('Please sign in first.')

      const eventData = {
        user_id: user.id,
        title: form.title.trim(),
        description: form.description.trim() || null,
        date: form.date,
        end_date: form.end_date || null,
        start_time: form.all_day ? null : form.start_time || null,
        end_time: form.all_day ? null : form.end_time || null,
        all_day: form.all_day,
        category: form.category,
        color: form.color,
        location: form.location.trim() || null,
        reminder_minutes:
          form.reminder_minutes === ''
            ? null
            : Number(form.reminder_minutes),
        recurrence: form.recurrence,
        recurrence_until:
          form.recurrence === 'none'
            ? null
            : form.recurrence_until || null
      }

      let result

      if (editingEvent) {
        result = await supabase
          .from('events')
          .update(eventData)
          .eq('id', editingEvent.id)
          .eq('user_id', user.id)
      } else {
        result = await supabase
          .from('events')
          .insert(eventData)
      }

      if (result.error) throw result.error

      setShowModal(false)
      setNotice(editingEvent ? 'Event updated successfully.' : 'Event created successfully.')

      await loadEvents()
    } catch (err) {
      console.error('Event save error:', err)
      setError(err.message || 'Unable to save event.')
    } finally {
      setSaving(false)
    }
  }

  // ========================================
  // DELETE EVENT
  // ========================================

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Delete "${event.title}"? This cannot be undone.`
    )

    if (!confirmed) return

    try {
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) throw new Error('Please sign in first.')

      const { error: deleteError } = await supabase
        .from('events')
        .delete()
        .eq('id', event.id)
        .eq('user_id', user.id)

      if (deleteError) throw deleteError

      setNotice('Event deleted.')
      await loadEvents()
    } catch (err) {
      console.error('Event deletion error:', err)
      setError(err.message || 'Unable to delete event.')
    }
  }

  // ========================================
  // NAVIGATION
  // ========================================

  const navigate = (direction) => {
    const next = new Date(currentDate)

    if (view === 'month') {
      next.setMonth(next.getMonth() + direction)
    } else if (view === 'week') {
      next.setDate(next.getDate() + direction * 7)
    } else {
      next.setDate(next.getDate() + direction)
    }

    setCurrentDate(next)
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const heading = useMemo(() => {
    if (view === 'month') {
      return currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
      })
    }

    if (view === 'week') {
      const start = startOfWeek(currentDate)
      const end = addDays(start, 6)

      if (start.getMonth() === end.getMonth()) {
        return `${start.toLocaleDateString('en-US', {
          month: 'long'
        })} ${start.getDate()} – ${end.getDate()}, ${end.getFullYear()}`
      }

      return `${start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })} – ${formatDate(end)}`
    }

    if (view === 'day') return formatDate(currentDate)

    return 'Upcoming events'
  }, [currentDate, view])

  // ========================================
  // FILTER EVENTS
  // ========================================

  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return events

    return events.filter((event) =>
      [
        event.title,
        event.description,
        event.location,
        event.category
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    )
  }, [events, search])

  const getEventsForDate = (date) => {
    const key = toDateKey(date)

    return filteredEvents
      .filter((event) => isEventOnDate(event, key))
      .sort((a, b) => {
        if (a.all_day && !b.all_day) return -1
        if (!a.all_day && b.all_day) return 1

        return (a.start_time || '').localeCompare(b.start_time || '')
      })
  }

  // ========================================
  // MONTH VIEW DATA
  // ========================================

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const monthDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ]

  while (monthDays.length % 7 !== 0) {
    monthDays.push(null)
  }

  // ========================================
  // WEEK VIEW DATA
  // ========================================

  const weekStart = startOfWeek(currentDate)

  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  )

  // ========================================
  // AGENDA DATA
  // ========================================

  const agendaEvents = useMemo(() => {
    const today = toDateKey(new Date())

    return filteredEvents
      .filter((event) => (event.end_date || event.date) >= today)
      .sort((a, b) => {
        const dateComparison = a.date.localeCompare(b.date)

        if (dateComparison !== 0) return dateComparison

        return (a.start_time || '').localeCompare(b.start_time || '')
      })
  }, [filteredEvents])

  // ========================================
  // EVENT CARD
  // ========================================

  const EventItem = ({ event, compact = false }) => {
    const color = getEventColor(event)

    return (
      <div
        className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
        style={{
          backgroundColor: `${color}12`,
          borderLeft: `3px solid ${color}`
        }}
        onClick={(e) => {
          e.stopPropagation()
          openEditModal(event)
        }}
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-white truncate">
            {event.title}
          </p>

          {!compact && (
            <p className="text-[10px] text-white/50 truncate">
              {event.all_day
                ? 'All day'
                : formatTime(event.start_time)}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            openEditModal(event)
          }}
          className="hidden group-hover:flex text-white/50 hover:text-[#F5B841]"
          aria-label="Edit event"
        >
          <Pencil size={12} />
        </button>
      </div>
    )
  }

  // ========================================
  // MONTH VIEW
  // ========================================

  const renderMonthView = () => (
    <div data-tour="calendar-grid">
      <div className="grid grid-cols-7 gap-1 md:gap-3 mb-3">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] md:text-xs font-semibold text-[#F5B841]/60 uppercase tracking-wider py-2"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-3">
        {monthDays.map((day, index) => {
          const date = day ? new Date(year, month, day) : null
          const dateKey = date ? toDateKey(date) : null
          const isToday = dateKey === todayKey
          const dayEvents = date ? getEventsForDate(date) : []

          return (
            <div
              key={index}
              onClick={() => date && openCreateModal(date)}
              className={`
                min-h-[76px] md:min-h-[112px] rounded-xl md:rounded-2xl
                border p-1.5 md:p-2 transition-colors cursor-pointer
                ${
                  !day
                    ? 'border-transparent bg-transparent pointer-events-none'
                    : isToday
                      ? 'border-[#F5B841]/50 bg-[#F5B841]/[0.08]'
                      : 'border-white/[0.06] bg-white/[0.02] hover:bg-[#D98A1C]/[0.06] hover:border-[#D98A1C]/30'
                }
              `}
            >
              {day && (
                <>
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`
                        w-7 h-7 flex items-center justify-center rounded-full
                        text-xs md:text-sm font-semibold
                        ${
                          isToday
                            ? 'bg-gradient-to-br from-[#F5B841] to-[#D98A1C] text-[#050505]'
                            : 'text-white/80'
                        }
                      `}
                    >
                      {day}
                    </span>

                    {dayEvents.length > 0 && (
                      <span className="text-[9px] text-white/40">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <EventItem
                        key={event.id}
                        event={event}
                        compact
                      />
                    ))}

                    {dayEvents.length > 2 && (
                      <p className="text-[9px] text-[#F5B841] px-1">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  // ========================================
  // WEEK VIEW
  // ========================================

  const renderWeekView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2">
      {weekDays.map((date) => {
        const key = toDateKey(date)
        const isToday = key === todayKey
        const dayEvents = getEventsForDate(date)

        return (
          <div
            key={key}
            className={`
              min-h-[150px] rounded-2xl border p-3
              ${
                isToday
                  ? 'border-[#F5B841]/40 bg-[#F5B841]/[0.06]'
                  : 'border-white/[0.06] bg-white/[0.02]'
              }
            `}
          >
            <button
              onClick={() => {
                setCurrentDate(date)
                setView('day')
              }}
              className="w-full flex items-center justify-between mb-3"
            >
              <span className="text-xs text-white/50">
                {WEEKDAYS[date.getDay()]}
              </span>

              <span
                className={`
                  w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold
                  ${
                    isToday
                      ? 'bg-gradient-to-br from-[#F5B841] to-[#D98A1C] text-[#050505]'
                      : 'text-white'
                  }
                `}
              >
                {date.getDate()}
              </span>
            </button>

            <div className="space-y-2">
              {dayEvents.length === 0 ? (
                <button
                  onClick={() => openCreateModal(date)}
                  className="w-full text-left text-[11px] text-white/20 hover:text-[#F5B841] py-2"
                >
                  + Add event
                </button>
              ) : (
                dayEvents.map((event) => (
                  <EventItem key={event.id} event={event} />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )

  // ========================================
  // DAY VIEW
  // ========================================

  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate)

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/50">
              {currentDate.toLocaleDateString('en-US', {
                weekday: 'long'
              })}
            </p>
            <h3 className="text-2xl font-bold text-[#F5B841]">
              {currentDate.getDate()}
            </h3>
          </div>

          <button
            onClick={() => openCreateModal(currentDate)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5B841]/10 border border-[#F5B841]/20 text-[#F5B841] text-sm hover:bg-[#F5B841]/20"
          >
            <Plus size={16} />
            Add event
          </button>
        </div>

        {dayEvents.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
            <CalendarIcon className="mx-auto text-white/20 mb-3" size={32} />
            <p className="text-white/50 text-sm">Nothing scheduled for this day.</p>
          </div>
        ) : (
          dayEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]"
            >
              <div className="w-1 self-stretch rounded-full" style={{ backgroundColor: getEventColor(event) }} />

              <div className="flex-1 min-w-0">
                <h4 className="text-white font-semibold">
                  {event.title}
                </h4>

                <p className="text-xs text-white/50 mt-1">
                  {event.all_day
                    ? 'All day'
                    : `${formatTime(event.start_time)}${event.end_time ? ` – ${formatTime(event.end_time)}` : ''}`}
                </p>

                {event.location && (
                  <p className="text-xs text-white/40 mt-2 flex items-center gap-1">
                    <MapPin size={12} />
                    {event.location}
                  </p>
                )}

                {event.description && (
                  <p className="text-sm text-white/60 mt-3 whitespace-pre-wrap">
                    {event.description}
                  </p>
                )}
              </div>

              <button
                onClick={() => openEditModal(event)}
                className="p-2 text-white/40 hover:text-[#F5B841]"
                aria-label="Edit event"
              >
                <Pencil size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    )
  }

  // ========================================
  // AGENDA VIEW
  // ========================================

  const renderAgendaView = () => {
    const grouped = agendaEvents.reduce((result, event) => {
      if (!result[event.date]) result[event.date] = []
      result[event.date].push(event)
      return result
    }, {})

    const dates = Object.keys(grouped)

    return (
      <div className="space-y-5">
        {dates.length === 0 ? (
          <div className="text-center py-16">
            <CalendarIcon className="mx-auto text-white/20 mb-3" size={36} />
            <p className="text-white/50">No upcoming events.</p>
            <button
              onClick={() => openCreateModal(new Date())}
              className="mt-4 text-sm text-[#F5B841] hover:underline"
            >
              Create your first event
            </button>
          </div>
        ) : (
          dates.map((dateKey) => {
            const date = parseDate(dateKey)

            return (
              <div key={dateKey}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5B841]/10 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-[#F5B841]/70 uppercase">
                      {date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-sm font-bold text-[#F5B841]">
                      {date.getDate()}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      {date.toLocaleDateString('en-US', {
                        weekday: 'long'
                      })}
                    </p>
                    <p className="text-xs text-white/40">
                      {formatDate(date)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 ml-5 pl-5 border-l border-white/10">
                  {grouped[dateKey].map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-[#D98A1C]/30 transition-colors"
                    >
                      <div
                        className="w-1 self-stretch rounded-full"
                        style={{ backgroundColor: getEventColor(event) }}
                      />

                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => openEditModal(event)}
                      >
                        <p className="text-sm text-white font-medium truncate">
                          {event.title}
                        </p>
                        <p className="text-xs text-white/40 mt-1">
                          {event.all_day
                            ? 'All day'
                            : formatTime(event.start_time)}
                          {event.location ? ` · ${event.location}` : ''}
                        </p>
                      </div>

                      <button
                        onClick={() => openEditModal(event)}
                        className="p-2 text-white/40 hover:text-[#F5B841]"
                        aria-label="Edit event"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>
    )
  }

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 pt-12 pb-32">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            Calendar
          </h1>

          <p className="text-white/50 text-sm">
            View your consistency and scheduled activities.
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#D98A1C]/[0.08] border border-[#D98A1C]/20 hidden md:flex items-center justify-center">
          <CalendarIcon className="text-[#F5B841]" size={24} />
        </div>
      </div>

      {/* CALENDAR CARD */}
      <div className="card p-4 md:p-8">

        {/* CONTROLS */}
        <div
          className="flex flex-col gap-5 mb-7"
          data-tour="calendar-view-toggles"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-[#D98A1C]/10 hover:border-[#D98A1C]/30 transition-colors"
                aria-label="Previous period"
              >
                <ChevronLeft size={20} className="text-white/80" />
              </button>

              <button
                onClick={() => navigate(1)}
                className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-[#D98A1C]/10 hover:border-[#D98A1C]/30 transition-colors"
                aria-label="Next period"
              >
                <ChevronRight size={20} className="text-white/80" />
              </button>

              <h2 className="text-base md:text-xl font-semibold text-white ml-2">
                {heading}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={goToToday}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-[#F5B841] border border-[#F5B841]/20 hover:bg-[#F5B841]/10"
              >
                Today
              </button>

              <button
                onClick={() => openCreateModal(currentDate)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F5B841] to-[#D98A1C] text-[#050505] text-sm font-semibold shadow-[0_2px_12px_rgba(217,138,28,0.2)] hover:brightness-110"
              >
                <Plus size={16} />
                <span>New event</span>
              </button>
            </div>
          </div>

          {/* VIEW SWITCHER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex bg-[#050505]/70 p-1 rounded-xl border border-white/[0.08] w-full sm:w-fit overflow-x-auto">
              {[
                { id: 'month', label: 'Month', icon: LayoutGrid },
                { id: 'week', label: 'Week', icon: CalendarDays },
                { id: 'day', label: 'Day', icon: Sun },
                { id: 'agenda', label: 'Agenda', icon: List }
              ].map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`
                      flex flex-1 sm:flex-none items-center justify-center gap-1.5
                      px-3 md:px-4 py-2 rounded-lg text-xs font-medium transition-colors
                      ${
                        view === item.id
                          ? 'bg-gradient-to-r from-[#F5B841] to-[#D98A1C] text-[#050505] shadow-[0_2px_12px_rgba(217,138,28,0.2)]'
                          : 'text-white/40 hover:text-[#F5B841] hover:bg-white/[0.04]'
                      }
                    `}
                  >
                    <Icon size={14} />
                    {item.label}
                  </button>
                )
              })}
            </div>

            {/* SEARCH */}
            <div className="relative w-full sm:max-w-[230px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#D98A1C]/50"
              />
            </div>
          </div>
        </div>

        {/* STATUS */}
        {notice && (
          <div className="flex items-center justify-between gap-3 mb-4 px-4 py-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 text-emerald-300 text-sm">
            <span className="flex items-center gap-2">
              <Check size={16} />
              {notice}
            </span>

            <button onClick={() => setNotice('')}>
              <X size={15} />
            </button>
          </div>
        )}

        {error && !showModal && (
          <div className="flex items-center gap-2 mb-4 px-4 py-3 rounded-xl bg-red-500/[0.08] border border-red-500/20 text-red-300 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* CALENDAR CONTENT */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[#F5B841]" size={28} />
            <p className="text-sm text-white/40">Loading your calendar...</p>
          </div>
        ) : (
          <>
            {view === 'month' && renderMonthView()}
            {view === 'week' && renderWeekView()}
            {view === 'day' && renderDayView()}
            {view === 'agenda' && renderAgendaView()}
          </>
        )}

        {/* LEGEND */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 mt-7 pt-5 border-t border-white/[0.06]">
          {CATEGORIES.map((category) => (
            <div key={category.value} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-[10px] text-white/40">
                {category.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ================================== */}
      {/* CREATE / EDIT EVENT MODAL */}
      {/* ================================== */}

      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 md:p-6"
          onClick={() => !saving && setShowModal(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0E0E10] border border-[#D98A1C]/20 shadow-[0_20px_80px_rgba(0,0,0,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-5 md:p-6 bg-[#0E0E10] border-b border-white/[0.07]">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingEvent ? 'Edit event' : 'Create event'}
                </h2>
                <p className="text-xs text-white/40 mt-1">
                  Add something to your schedule.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="p-2 rounded-xl bg-white/[0.05] text-white/60 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-5 md:p-6 space-y-5">

              {/* TITLE */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  Event title *
                </label>

                <input
                  required
                  autoFocus
                  value={form.title}
                  onChange={(e) => handleFormChange('title', e.target.value)}
                  placeholder="What are you planning?"
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-[#D98A1C]/50"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Add some details..."
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-white/30 outline-none resize-y focus:border-[#D98A1C]/50"
                />
              </div>

              {/* DATE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">
                    Start date *
                  </label>

                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => handleFormChange('date', e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white outline-none focus:border-[#D98A1C]/50 [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">
                    End date <span className="text-white/30">(optional)</span>
                  </label>

                  <input
                    type="date"
                    min={form.date}
                    value={form.end_date}
                    onChange={(e) => handleFormChange('end_date', e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white outline-none focus:border-[#D98A1C]/50 [color-scheme:dark]"
                  />
                </div>
              </div>

              {/* ALL DAY */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.all_day}
                  onChange={(e) => handleFormChange('all_day', e.target.checked)}
                  className="w-4 h-4 accent-[#F5B841]"
                />
                <span className="text-sm text-white/70">All-day event</span>
              </label>

              {/* TIME */}
              {!form.all_day && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-2">
                      Start time
                    </label>

                    <input
                      type="time"
                      value={form.start_time}
                      onChange={(e) => handleFormChange('start_time', e.target.value)}
                      className="w-full px-3 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white outline-none [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/60 mb-2">
                      End time
                    </label>

                    <input
                      type="time"
                      value={form.end_time}
                      onChange={(e) => handleFormChange('end_time', e.target.value)}
                      className="w-full px-3 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>
              )}

              {/* CATEGORY */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  Category
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category.value}
                      type="button"
                      onClick={() => handleFormChange('category', category.value)}
                      className={`
                        flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs transition-colors
                        ${
                          form.category === category.value
                            ? 'bg-white/[0.08] border-[#F5B841]/50 text-white'
                            : 'bg-white/[0.02] border-white/[0.07] text-white/50 hover:border-white/20'
                        }
                      `}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* LOCATION */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  Location
                </label>

                <div className="relative">
                  <MapPin
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                  />

                  <input
                    value={form.location}
                    onChange={(e) => handleFormChange('location', e.target.value)}
                    placeholder="Add a location"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-[#D98A1C]/50"
                  />
                </div>
              </div>

              {/* REMINDER */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  <span className="inline-flex items-center gap-2">
                    <Bell size={14} />
                    Reminder preference
                  </span>
                </label>

                <select
                  value={form.reminder_minutes}
                  onChange={(e) => handleFormChange('reminder_minutes', e.target.value)}
                  className="w-full px-3 py-3 rounded-xl bg-[#151518] border border-white/10 text-white outline-none focus:border-[#D98A1C]/50"
                >
                  <option value="">No reminder</option>
                  <option value="0">At event time</option>
                  <option value="5">5 minutes before</option>
                  <option value="10">10 minutes before</option>
                  <option value="15">15 minutes before</option>
                  <option value="30">30 minutes before</option>
                  <option value="60">1 hour before</option>
                  <option value="1440">1 day before</option>
                </select>

                <p className="text-[10px] text-white/30 mt-2">
                  This saves your reminder preference. Actual notifications need a separate notification service.
                </p>
              </div>

              {/* RECURRENCE */}
              <div>
                <label className="block text-xs font-medium text-white/60 mb-2">
                  Repeat
                </label>

                <select
                  value={form.recurrence}
                  onChange={(e) => handleFormChange('recurrence', e.target.value)}
                  className="w-full px-3 py-3 rounded-xl bg-[#151518] border border-white/10 text-white outline-none focus:border-[#D98A1C]/50"
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Every day</option>
                  <option value="weekly">Every week</option>
                  <option value="monthly">Every month</option>
                  <option value="yearly">Every year</option>
                </select>

                {form.recurrence !== 'none' && (
                  <div className="mt-3">
                    <label className="block text-xs text-white/50 mb-2">
                      Repeat until (optional)
                    </label>

                    <input
                      type="date"
                      min={form.date}
                      value={form.recurrence_until}
                      onChange={(e) => handleFormChange('recurrence_until', e.target.value)}
                      className="w-full px-3 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white outline-none [color-scheme:dark]"
                    />

                    <p className="text-[10px] text-white/30 mt-2">
                      The repeat preference is saved. Recurring event generation is not yet enabled.
                    </p>
                  </div>
                )}
              </div>

              {/* FORM ERROR */}
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/[0.08] border border-red-500/20 text-red-300 text-xs">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}

              {/* ACTIONS */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/[0.07]">
                {editingEvent ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteEvent(editingEvent)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 text-sm"
                  >
                    <Trash2 size={15} />
                    Delete event
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex w-full sm:w-auto gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setShowModal(false)}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white/60 text-sm hover:bg-white/10"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#F5B841] to-[#D98A1C] text-[#050505] text-sm font-bold hover:brightness-110 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={15} />
                        {editingEvent ? 'Save changes' : 'Create event'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
