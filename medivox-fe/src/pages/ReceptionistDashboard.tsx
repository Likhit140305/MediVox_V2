import { useState, useEffect } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { api } from '../lib/api'
import { useQueueWebSocket } from '../lib/useWebSocket'
import { LayoutGrid, Calendar as CalendarIcon } from 'lucide-react'
import { CalendarView } from '../components/CalendarView'
import { Views } from 'react-big-calendar'

type DoctorDto = {
  id: number
  full_name: string
  specialty?: string
}

function DoctorCalendarCard({ doctor }: { doctor: DoctorDto }) {
  const { status: wsStatus } = useQueueWebSocket(doctor.id)

  const titleNode = (
    <div className="flex items-center gap-2">
      <span className="text-lg font-bold text-slate-900">Dr. {doctor.full_name}</span>
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
        wsStatus === 'connected' ? 'bg-green-100 text-green-700 border border-green-200' :
        wsStatus === 'connecting' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-red-100 text-red-700 border border-red-200'
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full ${
          wsStatus === 'connected' ? 'bg-green-500' :
          wsStatus === 'connecting' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'
        }`} />
        {wsStatus === 'connected' ? 'Live' : wsStatus === 'connecting' ? 'Connecting' : 'Offline'}
      </span>
    </div>
  )

  return (
    <Card className="flex flex-col p-4 shadow-lg bg-white border border-slate-200/80 rounded-2xl overflow-hidden">
      <CalendarView
        user={{ role: 'receptionist' }}
        doctorIdProp={doctor.id}
        hideDoctorSelect={true}
        defaultView={Views.DAY}
        heightClass="h-[560px]"
        showBookButton={false}
        customTitle={titleNode}
        customSubtitle={doctor.specialty || 'General Practice'}
      />
    </Card>
  )
}

export default function ReceptionistDashboard() {
  const [doctors, setDoctors] = useState<DoctorDto[]>([])
  const [layoutMode, setLayoutMode] = useState<'grid' | 'tabbed'>('grid')
  const [activeTabDoctorId, setActiveTabDoctorId] = useState<number | 'all'>('all')

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await api.get('/doctors/', { params: { page_size: 50 } })
        setDoctors(res.data.results || res.data)
      } catch (err) {
        console.error('Failed to load doctors', err)
      }
    }
    void loadDoctors()
  }, [])

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Reception Desk - Doctor Calendars</h1>
          <p className="text-slate-500">Live side-by-side calendars and walk-in management across all clinic doctors.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <Button
            size="sm"
            variant={layoutMode === 'grid' ? 'primary' : 'secondary'}
            onClick={() => setLayoutMode('grid')}
            className="gap-1.5 text-xs"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Side-by-Side Calendars
          </Button>
          <Button
            size="sm"
            variant={layoutMode === 'tabbed' ? 'primary' : 'secondary'}
            onClick={() => setLayoutMode('tabbed')}
            className="gap-1.5 text-xs"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            Focused Calendar
          </Button>
        </div>
      </div>

      {layoutMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {doctors.map(doctor => (
            <DoctorCalendarCard key={doctor.id} doctor={doctor} />
          ))}
          {doctors.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
              Loading doctor calendars...
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Button
              size="sm"
              variant={activeTabDoctorId === 'all' ? 'primary' : 'secondary'}
              onClick={() => setActiveTabDoctorId('all')}
            >
              All Doctors
            </Button>
            {doctors.map(d => (
              <Button
                key={d.id}
                size="sm"
                variant={activeTabDoctorId === d.id ? 'primary' : 'secondary'}
                onClick={() => setActiveTabDoctorId(d.id)}
              >
                Dr. {d.full_name}
              </Button>
            ))}
          </div>
          <Card className="p-4 bg-white shadow-lg border border-slate-200/80 rounded-2xl">
            <CalendarView
              user={{ role: 'receptionist' }}
              doctorIdProp={activeTabDoctorId}
              hideDoctorSelect={true}
              defaultView={Views.WEEK}
              heightClass="h-[700px]"
              showBookButton={false}
            />
          </Card>
        </div>
      )}
    </div>
  )
}
