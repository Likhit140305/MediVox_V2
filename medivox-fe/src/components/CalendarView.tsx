import React, { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, ChevronRight, User, Calendar as CalendarIcon, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export type AppointmentDto = {
  id: number
  patient: number
  patient_name?: string
  doctor: number
  doctor_name?: string
  starts_at: string
  ends_at: string
  reason: string
  status: 'scheduled' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'
  source: string
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay()
  return day === 0 ? 6 : day - 1 // Monday as first day of week (0 = Monday, 6 = Sunday)
}

function formatTime(dateString: string) {
  return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(dateString))
}

const statusColorMap: Record<string, string> = {
  scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  checked_in: 'bg-amber-50 text-amber-700 border-amber-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-green-50 text-green-700 border-green-200',
  no_show: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-slate-100 text-slate-500 border-slate-200'
}

export function CalendarView({ showBookButton = false, onMarkOver }: { showBookButton?: boolean, onMarkOver?: (id: number, e: React.MouseEvent) => void }) {
  const navigate = useNavigate()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(false)

  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth()

  useEffect(() => {
    let active = true
    const fetchAppointments = async () => {
      setLoading(true)
      try {
        // Date-filtered API call exactly as requested
        const startOfMonth = new Date(currentYear, currentMonth, 1).toISOString()
        const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59).toISOString()
        
        const response = await api.get('/appointments/', {
          params: {
            starts_at_after: startOfMonth,
            starts_at_before: endOfMonth,
            page_size: 500
          }
        })
        if (active) {
          const results = Array.isArray(response.data?.results) ? response.data.results : (Array.isArray(response.data) ? response.data : [])
          setAppointments(results as AppointmentDto[])
        }
      } catch (err) {
        console.error('Failed to load calendar appointments', err)
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchAppointments()
    return () => { active = false }
  }, [currentYear, currentMonth])

  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth)

  const calendarDays = useMemo(() => {
    const days = []
    // Previous month padding
    const prevMonthDays = getDaysInMonth(currentYear, currentMonth - 1)
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, isCurrentMonth: false, date: new Date(currentYear, currentMonth - 1, prevMonthDays - i) })
    }
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, isCurrentMonth: true, date: new Date(currentYear, currentMonth, i) })
    }
    // Next month padding to complete the grid (up to 42 cells, i.e., 6 weeks)
    const totalCells = Math.ceil(days.length / 7) * 7
    let nextMonthDay = 1
    while (days.length < totalCells) {
      days.push({ day: nextMonthDay++, isCurrentMonth: false, date: new Date(currentYear, currentMonth + 1, nextMonthDay - 1) })
    }
    return days
  }, [currentYear, currentMonth, daysInMonth, firstDay])

  const nextMonth = () => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))
  const prevMonth = () => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))
  const goToday = () => {
    setCurrentDate(new Date())
    setSelectedDate(new Date())
  }

  const selectedDateStr = selectedDate.toISOString().split('T')[0]
  const appointmentsForSelectedDate = appointments.filter(a => a.starts_at.startsWith(selectedDateStr)).sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(currentDate)}
          </h2>
          <p className="text-sm text-slate-500">Appointments by day.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={prevMonth}><ChevronLeft className="w-4 h-4" /></Button>
          <Button variant="secondary" onClick={goToday}>Today</Button>
          <Button variant="secondary" onClick={nextMonth}><ChevronRight className="w-4 h-4" /></Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden bg-white">
        {loading && <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center"><div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" /></div>}
        <div className="grid grid-cols-7 border-b border-slate-200">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="py-3 text-center text-xs font-medium uppercase tracking-wider text-slate-500 border-r border-slate-200 last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 auto-rows-[120px]">
          {calendarDays.map((dayData, idx) => {
            const dateStr = dayData.date.toISOString().split('T')[0]
            const dayAppointments = appointments.filter(a => a.starts_at.startsWith(dateStr)).sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
            const isSelected = selectedDateStr === dateStr
            
            return (
              <div 
                key={idx} 
                onClick={() => setSelectedDate(dayData.date)}
                className={`border-r border-b border-slate-200 last:border-r-0 p-2 cursor-pointer transition-colors
                  ${!dayData.isCurrentMonth ? 'bg-slate-50/50 text-slate-400' : 'bg-white text-slate-900 hover:bg-slate-50'}
                  ${isSelected ? 'ring-2 ring-inset ring-slate-900 bg-slate-50' : ''}
                `}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${dateStr === new Date().toISOString().split('T')[0] ? 'bg-slate-900 text-white' : ''}`}>
                    {dayData.day}
                  </span>
                </div>
                <div className="space-y-1 overflow-y-auto max-h-[80px] no-scrollbar">
                  {dayAppointments.slice(0, 3).map(appt => (
                    <div key={appt.id} className={`text-[10px] px-1.5 py-0.5 rounded flex gap-1 items-center font-medium border truncate ${statusColorMap[appt.status] || statusColorMap.scheduled}`}>
                      <span>{formatTime(appt.starts_at)}</span>
                      <span className="truncate">{appt.patient_name?.split(' ')[0] || 'Patient'}</span>
                    </div>
                  ))}
                  {dayAppointments.length > 3 && (
                    <div className="text-[10px] text-slate-500 font-medium px-1.5 py-0.5">+{dayAppointments.length - 3} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <Card className="p-0 overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-900">{selectedDateStr}</h3>
          {showBookButton && (
            <Button variant="primary" size="sm" onClick={() => navigate(`/app/booking?date=${selectedDateStr}`)}>
              Book on this day
            </Button>
          )}
        </div>
        <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
          {appointmentsForSelectedDate.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center">
              <CalendarIcon className="w-8 h-8 mb-3 text-slate-300" />
              No appointments scheduled for this date.
            </div>
          ) : (
            appointmentsForSelectedDate.map(appt => {
              const isOver = (appt.status === 'scheduled' || appt.status === 'checked_in' || appt.status === 'in_progress') && new Date() > new Date(appt.ends_at)
              const displayStatus = isOver ? 'over' : appt.status
              
              return (
                <div key={appt.id} className="flex items-center p-4 gap-4 bg-white hover:bg-slate-50 transition-colors">
                  <div className="text-sm font-medium text-slate-900 min-w-[80px]">
                    {formatTime(appt.starts_at)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{appt.patient_name || 'Patient'}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[200px]">{appt.reason}</p>
                  </div>
                  <div className="hidden md:flex flex-1 items-center gap-2 text-sm text-slate-600">
                    <User className="w-4 h-4 text-slate-400" />
                    {appt.doctor_name || 'Doctor'}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${isOver ? 'bg-slate-100 text-slate-600 border-slate-200' : (statusColorMap[appt.status] || statusColorMap.scheduled)}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${appt.status === 'completed' ? 'bg-green-600' : appt.status === 'no_show' ? 'bg-red-600' : appt.status.includes('check') || appt.status.includes('progress') ? 'bg-amber-500' : isOver ? 'bg-slate-400' : 'bg-blue-600'}`} />
                      {displayStatus.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                    {onMarkOver && (appt.status === 'scheduled' || appt.status === 'checked_in' || appt.status === 'in_progress') && (
                      <Button size="sm" variant="secondary" onClick={(e) => onMarkOver(appt.id, e)}>Mark over</Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </Card>
    </div>
  )
}
