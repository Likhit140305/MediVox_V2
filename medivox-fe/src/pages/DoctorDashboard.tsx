import { useEffect, useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { api } from '../lib/api'
import { X, ChevronRight, FileText, Activity, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUIStore } from '../store/uistore'

type DashboardData = {
  metrics: {
    today_total: number
    completed: number
    remaining: number
    next_patient: string | null
  }
  appointments: Array<{
    id: number
    patient_id: number
    patient_name: string
    age: number | null
    gender: string
    starts_at: string
    ends_at: string
    reason: string
    status: string
    last_visit: string | null
  }>
}

type SymptomSummary = {
  id: number
  summary_text: string
  status: string
  created_at: string
}

export default function DoctorDashboard({ user }: { user: any }) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  
  const [selectedPatient, setSelectedPatient] = useState<DashboardData['appointments'][0] | null>(null)
  const [aiSummaries, setAiSummaries] = useState<SymptomSummary[]>([])
  const [loadingSummaries, setLoadingSummaries] = useState(false)
  const { refreshTick } = useUIStore()

  useEffect(() => {
    let active = true
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/doctors/dashboard/', { params: { _t: Date.now() } })
        if (active) setData(response.data)
      } catch (err) {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchDashboard()
    return () => { active = false }
  }, [refreshTick])

  const openPatientDrawer = async (appt: DashboardData['appointments'][0]) => {
    setSelectedPatient(appt)
    setLoadingSummaries(true)
    setAiSummaries([])
    try {
      const response = await api.get('/clinical/symptom-summaries/', {
        params: { patient: appt.patient_id, page_size: 5 }
      })
      const results = Array.isArray(response.data?.results) ? response.data.results : response.data
      setAiSummaries(Array.isArray(results) ? results : [])
    } catch (err) {
      console.error("Failed to load AI summaries", err)
    } finally {
      setLoadingSummaries(false)
    }
  }

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">Dashboard metrics could not be loaded.</p>
  if (loading || !data) return <p className="p-4 text-sm text-slate-500">Loading dashboard...</p>

  const metrics = data.metrics

  return (
    <div className="space-y-8 relative">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Hello Dr. {user.full_name},
        </h1>
        <p className="text-slate-500">Please see below your appointments for the day.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 space-y-1">
          <p className="text-sm font-medium text-slate-500">Today's Patients</p>
          <p className="text-2xl font-bold text-slate-900">{metrics.today_total}</p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-sm font-medium text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-slate-900">{metrics.completed}</p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-sm font-medium text-slate-500">Remaining</p>
          <p className="text-2xl font-bold text-slate-900">{metrics.remaining}</p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-sm font-medium text-slate-500">Next Patient</p>
          <p className="text-lg font-bold text-slate-900 truncate">
            {metrics.next_patient || 'None scheduled'}
          </p>
        </Card>
      </div>

      {/* Appointments List */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Today's Schedule</h2>
        {data.appointments.length === 0 ? (
          <Card className="p-8 text-center text-slate-500">
            No appointments scheduled for today.
          </Card>
        ) : (
          <div className="space-y-3">
            {data.appointments.map((appt) => {
              const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(appt.starts_at))
              const isPast = new Date(appt.ends_at) < new Date()
              
              return (
                <Card 
                  key={appt.id} 
                  className={`p-4 transition-colors cursor-pointer hover:border-slate-300 ${isPast ? 'bg-slate-50/50 opacity-75' : 'bg-white'}`}
                  onClick={() => void openPatientDrawer(appt)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-20 text-sm font-semibold text-slate-700">{time}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900">{appt.patient_name}</p>
                          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            {appt.age ? `${appt.age}y` : 'Age N/A'} • {appt.gender || 'U'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5 truncate max-w-sm">
                          {appt.reason || 'No specific reason provided'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-medium text-slate-500 capitalize bg-slate-100 px-2.5 py-1 rounded-md">
                        {appt.status.replace('_', ' ')}
                      </span>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Slide-out Drawer */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setSelectedPatient(null)}
          />
          
          {/* Drawer Panel */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedPatient.patient_name}</h2>
                <p className="text-sm text-slate-500">
                  {selectedPatient.age ? `${selectedPatient.age} years` : 'Age N/A'} • {selectedPatient.gender || 'Unspecified'}
                </p>
              </div>
              <button 
                onClick={() => setSelectedPatient(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Visit Details */}
              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-slate-500" /> Current Visit
                </h3>
                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                  <div>
                    <span className="text-xs text-slate-500 block">Reason</span>
                    <p className="text-sm font-medium">{selectedPatient.reason || 'None provided'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Last Visit</span>
                    <p className="text-sm font-medium">
                      {selectedPatient.last_visit 
                        ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(selectedPatient.last_visit))
                        : 'First visit'}
                    </p>
                  </div>
                </div>
              </section>

              {/* AI Findings */}
              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-500" /> AI Clinical Summary
                </h3>
                {loadingSummaries ? (
                  <div className="flex justify-center p-8">
                    <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : aiSummaries.length > 0 ? (
                  <div className="space-y-3">
                    {aiSummaries.map(summary => (
                      <div key={summary.id} className="p-4 rounded-xl border border-amber-100 bg-amber-50/30 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {summary.summary_text}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic p-4 bg-slate-50 rounded-xl border border-slate-100">
                    No recent AI findings recorded for this patient.
                  </p>
                )}
              </section>

            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <Link to="/app/patients">
                <Button variant="secondary" className="w-full justify-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Open Full Chart
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
