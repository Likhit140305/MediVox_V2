import React, { useState, useEffect, useCallback } from 'react'
import { Calendar, dateFnsLocalizer, View, Views, Event } from 'react-big-calendar'
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enIN } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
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

type DoctorDto = {
  id: number
  full_name: string
}

const locales = {
  'en-IN': enIN,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
})

const DnDCalendar = withDragAndDrop(Calendar)

const statusColorMap: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
  checked_in: 'bg-amber-100 text-amber-800 border-amber-200',
  in_progress: 'bg-amber-100 text-amber-800 border-amber-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  no_show: 'bg-red-100 text-red-800 border-red-200',
  cancelled: 'bg-slate-100 text-slate-800 border-slate-200'
}

type CalendarEvent = Event & {
  resource: AppointmentDto
}

export function CalendarView({ 
  showBookButton = false, 
  onMarkOver,
  user
}: { 
  showBookButton?: boolean, 
  onMarkOver?: (id: number, e: React.MouseEvent) => void,
  user?: { role: string, doctor_profile_id?: number | null }
}) {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<View>(Views.WEEK)
  const [date, setDate] = useState(new Date())
  
  const [doctors, setDoctors] = useState<DoctorDto[]>([])
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('all')

  const isDoctor = user?.role === 'doctor'

  useEffect(() => {
    if (!isDoctor) {
      api.get('/doctors/', { params: { page_size: 100 } }).then(res => {
        const results = Array.isArray(res.data?.results) ? res.data.results : (Array.isArray(res.data) ? res.data : [])
        setDoctors(results)
      }).catch(err => console.error("Could not load doctors", err))
    }
  }, [isDoctor])

  const fetchAppointments = useCallback(async (currentDate: Date, currentView: View) => {
    setLoading(true)
    try {
      let start = new Date(currentDate)
      let end = new Date(currentDate)

      if (currentView === Views.MONTH || currentView === Views.AGENDA) {
        start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59)
      } else if (currentView === Views.WEEK || currentView === Views.WORK_WEEK) {
        start.setDate(currentDate.getDate() - currentDate.getDay())
        start.setHours(0, 0, 0, 0)
        end = new Date(start)
        end.setDate(start.getDate() + 7)
        end.setHours(23, 59, 59, 999)
      } else {
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)
      }

      start.setDate(start.getDate() - 7)
      end.setDate(end.getDate() + 7)

      const params: any = {
        starts_at_after: start.toISOString(),
        starts_at_before: end.toISOString(),
        page_size: 500
      }
      
      if (!isDoctor && selectedDoctorId !== 'all') {
        params.doctor = selectedDoctorId
      }

      const response = await api.get('/appointments/', { params })
      const results = Array.isArray(response.data?.results) ? response.data.results : (Array.isArray(response.data) ? response.data : [])
      setAppointments(results as AppointmentDto[])
    } catch (err) {
      console.error('Failed to load calendar appointments', err)
    } finally {
      setLoading(false)
    }
  }, [isDoctor, selectedDoctorId])

  useEffect(() => {
    void fetchAppointments(date, view)
  }, [fetchAppointments, date, view])

  const events: CalendarEvent[] = appointments.map(appt => ({
    title: appt.patient_name || 'Patient',
    start: new Date(appt.starts_at),
    end: new Date(appt.ends_at),
    resource: appt
  }))

  const onEventDrop = async (args: any) => {
    const { event, start, end } = args
    if (window.confirm(`Are you sure you want to move the appointment for ${event.title}?`)) {
      try {
        await api.patch(`/appointments/${event.resource.id}/`, {
          starts_at: start.toISOString(),
          ends_at: end.toISOString()
        })
        setAppointments(prev => prev.map(a => 
          a.id === event.resource.id 
            ? { ...a, starts_at: start.toISOString(), ends_at: end.toISOString() } 
            : a
        ))
      } catch (err: any) {
        if (err.response?.data) {
          alert(`Could not reschedule: ${JSON.stringify(err.response.data)}`)
        } else {
          alert("Could not update the appointment. Please check availability and rules.")
        }
      }
    }
  }
  
  const onEventResize = async (args: any) => {
    const { event, start, end } = args
    if (window.confirm(`Are you sure you want to resize the appointment for ${event.title}?`)) {
      try {
        await api.patch(`/appointments/${event.resource.id}/`, {
          starts_at: start.toISOString(),
          ends_at: end.toISOString()
        })
        setAppointments(prev => prev.map(a => 
          a.id === event.resource.id 
            ? { ...a, starts_at: start.toISOString(), ends_at: end.toISOString() } 
            : a
        ))
      } catch (err: any) {
        if (err.response?.data) {
          alert(`Could not resize: ${JSON.stringify(err.response.data)}`)
        } else {
          alert("Could not update the appointment. Please check availability and rules.")
        }
      }
    }
  }

  const EventComponent = ({ event }: { event: CalendarEvent }) => {
    const statusClass = statusColorMap[event.resource.status] || statusColorMap.scheduled
    return (
      <div className={`p-1 text-[11px] leading-tight h-full w-full rounded border overflow-hidden ${statusClass}`}>
        <div className="font-semibold">{event.title}</div>
        <div className="truncate opacity-90">{event.resource.reason}</div>
        <div className="font-medium opacity-75 mt-0.5">{event.resource.doctor_name}</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Calendar
          </h2>
          <p className="text-sm text-slate-500">Manage your schedule</p>
        </div>
        <div className="flex items-center gap-3">
          {!isDoctor && (
            <select 
              value={selectedDoctorId} 
              onChange={e => setSelectedDoctorId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white min-w-[150px]"
            >
              <option value="all">All Doctors</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>Dr. {d.full_name}</option>
              ))}
            </select>
          )}
          {showBookButton && (
            <Button variant="primary" onClick={() => navigate(`/app/booking?date=${format(date, 'yyyy-MM-dd')}`)}>
              Book Appointment
            </Button>
          )}
        </div>
      </div>

      <Card className="p-4 bg-white relative">
        {loading && <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center"><div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" /></div>}
        <div className="h-[700px] rbc-custom-theme">
          <DnDCalendar
            localizer={localizer}
            events={events}
            onEventDrop={onEventDrop}
            onEventResize={onEventResize}
            resizable
            selectable
            onSelectSlot={(slotInfo) => {
              if (showBookButton && slotInfo.action === 'click') {
                navigate(`/app/booking?date=${format(slotInfo.start, 'yyyy-MM-dd')}&time=${format(slotInfo.start, 'HH:mm')}`)
              }
            }}
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            defaultView={Views.WEEK}
            step={15}
            timeslots={4}
            min={new Date(0, 0, 0, 7, 0, 0)}
            max={new Date(0, 0, 0, 21, 0, 0)}
            components={{
              event: EventComponent
            }}
            eventPropGetter={() => ({
              className: 'border-0 bg-transparent p-0',
              style: { backgroundColor: 'transparent' }
            })}
          />
        </div>
      </Card>
    </div>
  )
}
