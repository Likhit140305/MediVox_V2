import { useState, useEffect, useCallback } from 'react'
import { Calendar, dateFnsLocalizer, type View, Views, type Event } from 'react-big-calendar'
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enIN } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { useQueueWebSocket } from '../lib/useWebSocket'
import { useUIStore } from '../store/uistore'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './shadcn/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './shadcn/alert-dialog'
import { toast } from './shadcn/toast'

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
  startOfWeek,
  getDay,
  locales,
})

const DnDCalendar = (withDragAndDrop as any).default ? (withDragAndDrop as any).default(Calendar) : withDragAndDrop(Calendar)

const statusColorMap: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
  checked_in: 'bg-amber-100 text-amber-800 border-amber-200',
  in_progress: 'bg-amber-100 text-amber-800 border-amber-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  no_show: 'bg-red-100 text-red-800 border-red-200',
  cancelled: 'bg-slate-100 text-slate-800 border-slate-200',
  needs_reschedule: 'bg-red-500 text-white border-red-700 shadow border-2 border-dashed border-red-200'
}

type CalendarEvent = Event & {
  resource: AppointmentDto
}

const CustomToolbar = (toolbar: any) => {
  const goToBack = () => toolbar.onNavigate('PREV')
  const goToNext = () => toolbar.onNavigate('NEXT')
  const goToCurrent = () => toolbar.onNavigate('TODAY')

  return (
    <div className="flex flex-col gap-3 mb-4">
      {/* Date above */}
      <div className="text-center font-semibold text-lg text-slate-800">
        {toolbar.label}
      </div>

      {/* Navigation and View switches on the same line */}
      <div className="flex items-center justify-between w-full">
        {/* Navigation */}
        <div className="flex items-center rounded-md shadow-sm">
          <button type="button" onClick={goToCurrent} className="relative inline-flex items-center rounded-l-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-10">Today</button>
          <button type="button" onClick={goToBack} className="relative -ml-px inline-flex items-center bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-10">Back</button>
          <button type="button" onClick={goToNext} className="relative -ml-px inline-flex items-center rounded-r-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-10">Next</button>
        </div>

        {/* View Switches */}
        <div className="flex items-center rounded-md shadow-sm">
          {Array.isArray(toolbar.views) ? toolbar.views.map((name: string, index: number) => (
            <button
              key={name}
              type="button"
              onClick={() => toolbar.onView(name)}
              className={`relative -ml-px inline-flex items-center bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-10 ${toolbar.view === name ? 'bg-slate-100 text-slate-900 z-10' : 'text-slate-600'} ${index === 0 ? 'rounded-l-md ml-0' : ''} ${index === toolbar.views.length - 1 ? 'rounded-r-md' : ''}`}
            >
              {name.charAt(0).toUpperCase() + name.slice(1)}
            </button>
          )) : Object.keys(toolbar.views).map((name: string, index: number, arr: string[]) => (
            <button
              key={name}
              type="button"
              onClick={() => toolbar.onView(name)}
              className={`relative -ml-px inline-flex items-center bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-10 ${toolbar.view === name ? 'bg-slate-100 text-slate-900 z-10' : 'text-slate-600'} ${index === 0 ? 'rounded-l-md ml-0' : ''} ${index === arr.length - 1 ? 'rounded-r-md' : ''}`}
            >
              {name.charAt(0).toUpperCase() + name.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function CalendarView({
  showBookButton = false,
  user,
  doctorIdProp,
  hideDoctorSelect = false,
  defaultView = Views.WEEK,
  heightClass = "h-[700px]",
  hideHeader = false,
  customTitle,
  customSubtitle
}: {
  showBookButton?: boolean,
  user?: { role: string, doctor_profile_id?: number | null },
  doctorIdProp?: string | number,
  hideDoctorSelect?: boolean,
  defaultView?: View,
  heightClass?: string,
  hideHeader?: boolean,
  customTitle?: React.ReactNode,
  customSubtitle?: React.ReactNode
}) {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<View>(defaultView)
  const [date, setDate] = useState(new Date())
  const { refreshTick } = useUIStore()

  const [doctors, setDoctors] = useState<DoctorDto[]>([])
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    doctorIdProp !== undefined ? String(doctorIdProp) : 'all'
  )

  useEffect(() => {
    if (doctorIdProp !== undefined) {
      setSelectedDoctorId(String(doctorIdProp))
    }
  }, [doctorIdProp])

  const isDoctor = user?.role === 'doctor'

  const [activeDoctorProfile, setActiveDoctorProfile] = useState<any>(null)

  useEffect(() => {
    const docId = isDoctor ? user?.doctor_profile_id : selectedDoctorId !== 'all' ? selectedDoctorId : null
    if (docId) {
      api.get(`/doctors/${docId}/`).then(res => {
        setActiveDoctorProfile(res.data)
      }).catch(err => console.error("Could not load doctor profile", err))
    } else {
      setActiveDoctorProfile(null)
    }
  }, [isDoctor, user?.doctor_profile_id, selectedDoctorId])

  const dayPropGetter = useCallback(
    (date: Date) => {
      if (activeDoctorProfile && activeDoctorProfile.working_days) {
        const day = date.getDay()
        const isoDay = day === 0 ? 7 : day
        if (!activeDoctorProfile.working_days.includes(isoDay)) {
          return {
            style: {
              background: 'repeating-linear-gradient(45deg, #f1f5f9, #f1f5f9 10px, #f8fafc 10px, #f8fafc 20px)',
              opacity: 0.6,
              pointerEvents: 'none' as const
            }
          }
        }
      }
      return {}
    },
    [activeDoctorProfile]
  )

  const activeDoctorWsId = isDoctor ? (user?.doctor_profile_id || null) : (selectedDoctorId !== 'all' ? Number(selectedDoctorId) : null)
  const { lastMessage } = useQueueWebSocket(activeDoctorWsId)

  const [showWalkinModal, setShowWalkinModal] = useState(false)
  const [patientsList, setPatientsList] = useState<{ id: number; full_name: string }[]>([])
  const [walkinForm, setWalkinForm] = useState({
    doctor: '',
    patient: '',
    starts_at: '',
    duration_minutes: 15,
    priority: 'normal',
    reason: 'Walk-in consultation'
  })
  const [suggestedShifts, setSuggestedShifts] = useState<any[] | null>(null)
  const [submittingWalkin, setSubmittingWalkin] = useState(false)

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

  const [confirmAction, setConfirmAction] = useState<{ type: 'drop' | 'resize'; event: CalendarEvent; start: Date; end: Date } | null>(null)
  const [errorAlert, setErrorAlert] = useState<string | null>(null)

  useEffect(() => {
    void fetchAppointments(date, view)
  }, [fetchAppointments, date, view, refreshTick])

  useEffect(() => {
    if (lastMessage) {
      if (lastMessage.type === 'appointment.created' || lastMessage.type === 'appointment.shifted') {
        const msg = lastMessage.type === 'appointment.created'
          ? `New walk-in added: ${lastMessage.payload?.patient_name || 'Patient'}`
          : `Appointment shifted: ${lastMessage.payload?.patient_name || 'Patient'}`
        toast.add({ title: msg, type: 'info' })
        void fetchAppointments(date, view)
      }
    }
  }, [lastMessage, fetchAppointments, date, view])

  const handleOpenWalkinModal = async (start: Date) => {
    if (isDoctor) return
    const isoString = format(start, "yyyy-MM-dd'T'HH:mm")
    setWalkinForm(prev => ({
      ...prev,
      doctor: selectedDoctorId !== 'all' ? selectedDoctorId : (doctors[0]?.id.toString() || ''),
      starts_at: isoString
    }))
    setSuggestedShifts(null)
    setShowWalkinModal(true)
    try {
      const res = await api.get('/patients/', { params: { page_size: 100 } })
      const results = Array.isArray(res.data?.results) ? res.data.results : (Array.isArray(res.data) ? res.data : [])
      setPatientsList(results)
      if (results.length > 0 && !walkinForm.patient) {
        setWalkinForm(prev => ({ ...prev, patient: results[0].id.toString() }))
      }
    } catch (err) {
      console.error('Failed to fetch patients for walkin', err)
    }
  }

  const handleCheckConflicts = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!walkinForm.doctor || !walkinForm.patient || !walkinForm.starts_at) {
      setErrorAlert("Please select Doctor, Patient, and Start Time.")
      return
    }
    setSubmittingWalkin(true)
    try {
      const res = await api.post('/appointments/walkin/suggest/', {
        doctor: Number(walkinForm.doctor),
        starts_at: new Date(walkinForm.starts_at).toISOString(),
        duration_minutes: Number(walkinForm.duration_minutes)
      })
      const shifts = res.data.shifts || []
      if (shifts.length === 0) {
        await handleConfirmWalkin([])
      } else {
        setSuggestedShifts(shifts)
      }
    } catch (err: any) {
      setErrorAlert(err.response?.data?.error || "Failed to check schedule conflicts.")
    } finally {
      setSubmittingWalkin(false)
    }
  }

  const handleConfirmWalkin = async (confirmedShifts: any[]) => {
    setSubmittingWalkin(true)
    try {
      await api.post('/appointments/walkin/confirm/', {
        doctor: Number(walkinForm.doctor),
        patient: Number(walkinForm.patient),
        starts_at: new Date(walkinForm.starts_at).toISOString(),
        duration_minutes: Number(walkinForm.duration_minutes),
        reason: walkinForm.reason,
        priority: walkinForm.priority,
        confirmed_shifts: confirmedShifts
      })
      setShowWalkinModal(false)
      setSuggestedShifts(null)
      toast.add({ title: "Walk-in appointment confirmed!", type: 'success' })
      void fetchAppointments(date, view)
    } catch (err: any) {
      setErrorAlert(err.response?.data?.error || "Failed to confirm walk-in appointment.")
    } finally {
      setSubmittingWalkin(false)
    }
  }

  const events: CalendarEvent[] = appointments.map(appt => {
    const start = new Date(appt.starts_at)
    let end = new Date(appt.ends_at)

    // Enforce a minimum 30-minute duration for rendering in Day/Week views
    if (end.getTime() - start.getTime() < 30 * 60 * 1000) {
      end = new Date(start.getTime() + 30 * 60 * 1000)
    }

    return {
      title: appt.patient_name || 'Patient',
      start,
      end,
      resource: appt
    }
  })

  const onEventDrop = (args: any) => {
    if (isDoctor) return
    setConfirmAction({ type: 'drop', event: args.event, start: args.start, end: args.end })
  }

  const onEventResize = (args: any) => {
    if (isDoctor) return
    setConfirmAction({ type: 'resize', event: args.event, start: args.start, end: args.end })
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    const { event, start, end } = confirmAction
    setConfirmAction(null)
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
        setErrorAlert(`Could not update: ${JSON.stringify(err.response.data)}`)
      } else {
        setErrorAlert("Could not update the appointment. Please check availability and rules.")
      }
    }
  }

  const eventPropGetter = useCallback(
    (event: CalendarEvent) => {
      const status = event.resource?.status
      const colorClass = statusColorMap[status] || 'bg-slate-100 text-slate-800 border-slate-200'
      return {
        className: `border rounded-md px-1.5 py-0.5 text-xs font-medium shadow-sm transition-all hover:brightness-95 overflow-hidden ${colorClass}`,
      }
    },
    []
  )

  const EventComponent = ({ event }: { event: any }) => {
    return (
      <div className="h-full overflow-hidden p-1 text-[11px] leading-tight">
        <div className="font-semibold">{event.title}</div>
        <div className="truncate opacity-90">{event.resource.reason}</div>
        <div className="font-medium opacity-75 mt-0.5">{event.resource.doctor_name}</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {customTitle || "Calendar"}
            </h2>
            <p className="text-xs text-slate-500">{customSubtitle || "Manage your schedule"}</p>
          </div>
          <div className="flex items-center gap-3">
            {!isDoctor && !hideDoctorSelect && (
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
            {!isDoctor && (
              <Button variant="secondary" onClick={() => void handleOpenWalkinModal(new Date())}>
                + Walk-in
              </Button>
            )}
            {!isDoctor && showBookButton && (
              <Button variant="primary" onClick={() => navigate(`/app/booking?date=${format(date, 'yyyy-MM-dd')}`)}>
                Book Appointment
              </Button>
            )}
          </div>
        </div>
      )}

      <Card className="p-4 bg-white relative">
        {loading && <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center"><div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" /></div>}
        <div className={`${heightClass} rbc-custom-theme`}>
          <DnDCalendar
            localizer={localizer}
            events={events}
            onEventDrop={!isDoctor ? onEventDrop : undefined}
            onEventResize={!isDoctor ? onEventResize : undefined}
            resizable={!isDoctor}
            selectable={!isDoctor}
            onSelectSlot={(slotInfo: any) => {
              if (!isDoctor && (slotInfo.action === 'click' || slotInfo.action === 'select')) {
                void handleOpenWalkinModal(slotInfo.start)
              }
            }}
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            defaultView={defaultView}
            step={15}
            timeslots={4}
            min={new Date(0, 0, 0, 7, 0, 0)}
            max={new Date(0, 0, 0, 21, 0, 0)}
            components={{
              event: EventComponent,
              toolbar: CustomToolbar
            }}
            eventPropGetter={eventPropGetter}
            dayPropGetter={dayPropGetter}
            onDrillDown={(date: Date) => {
              setDate(date)
              setView(Views.DAY)
            }}
          />
        </div>
      </Card>

      <AlertDialog open={!!confirmAction} onOpenChange={(open) => { if (!open) setConfirmAction(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm {confirmAction?.type === 'drop' ? 'Reschedule' : 'Resize'}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {confirmAction?.type === 'drop' ? 'move' : 'resize'} the appointment for <strong className="text-slate-900">{confirmAction?.event.title}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleConfirmAction()}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!errorAlert} onOpenChange={(open) => { if (!open) setErrorAlert(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">Action failed</AlertDialogTitle>
            <AlertDialogDescription>{errorAlert}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setErrorAlert(null)}>Okay</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showWalkinModal && !suggestedShifts} onOpenChange={setShowWalkinModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Book Walk-In Consultation</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCheckConflicts} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Doctor</label>
              <select
                value={walkinForm.doctor}
                onChange={e => setWalkinForm({ ...walkinForm, doctor: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                required
              >
                <option value="">Select Doctor</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>Dr. {d.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Patient</label>
              <select
                value={walkinForm.patient}
                onChange={e => setWalkinForm({ ...walkinForm, patient: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                required
              >
                <option value="">Select Patient</option>
                {patientsList.map(p => (
                  <option key={p.id} value={p.id}>{p.full_name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Start Time</label>
                <input
                  type="datetime-local"
                  value={walkinForm.starts_at}
                  onChange={e => setWalkinForm({ ...walkinForm, starts_at: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Duration (mins)</label>
                <input
                  type="number"
                  value={walkinForm.duration_minutes}
                  onChange={e => setWalkinForm({ ...walkinForm, duration_minutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  min={5}
                  step={5}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
              <select
                value={walkinForm.priority}
                onChange={e => setWalkinForm({ ...walkinForm, priority: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Reason</label>
              <input
                type="text"
                value={walkinForm.reason}
                onChange={e => setWalkinForm({ ...walkinForm, reason: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                placeholder="Walk-in consultation"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => setShowWalkinModal(false)}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submittingWalkin}>
                {submittingWalkin ? 'Checking...' : 'Check Availability & Book'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showWalkinModal && !!suggestedShifts} onOpenChange={(open) => {
        if (!open) {
          setShowWalkinModal(false)
          setSuggestedShifts(null)
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <span className="font-semibold text-lg">Schedule Conflict Detected</span>
            </DialogTitle>
            <DialogDescription>
              Booking this walk-in will overlap with existing appointments. The following schedule adjustments are recommended:
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-60 overflow-y-auto space-y-2 mb-4 pr-1">
            {suggestedShifts?.map((shift, idx) => (
              <div key={idx} className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/60 text-xs">
                <div className="font-medium text-slate-900 mb-1">{shift.patient_name}</div>
                <div className="text-slate-600">
                  Old: {format(new Date(shift.old_starts_at), 'hh:mm a')} - {format(new Date(shift.old_ends_at), 'hh:mm a')}
                </div>
                <div className="font-medium text-amber-800">
                  New: {format(new Date(shift.new_starts_at), 'hh:mm a')} - {format(new Date(shift.new_ends_at), 'hh:mm a')}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mb-6">
            Patients will be automatically notified via SMS of their adjusted time slot.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSuggestedShifts(null)}>Back</Button>
            <Button
              variant="primary"
              onClick={() => void handleConfirmWalkin(suggestedShifts || [])}
              disabled={submittingWalkin}
            >
              {submittingWalkin ? 'Confirming...' : 'Confirm Shifts & Book Walk-In'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
