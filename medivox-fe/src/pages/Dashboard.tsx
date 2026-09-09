import { useEffect, useState, useRef } from 'react'
import { Card } from '../components/ui/Card'
import { api } from '../lib/api'
import { useRealtimeEvents } from '../hooks/useRealtimeEvents'

type Metrics = { appointments: { total: number; today: number; completion_rate: number }; followups: { total: number; due_today: number; conversion_rate: number }; queue: { waiting: number; serving: number; average_wait_seconds: number } }
export default function Dashboard() {
  const [data, setData] = useState<Metrics | null>(null)
  const [error, setError] = useState(false)
  const todayRef = useRef(new Date().getDate())

  const loadData = () => {
    api.get<Metrics>('/reports/dashboard/')
      .then(({ data }) => setData(data))
      .catch(() => setError(true))
  }

  useEffect(() => {
    loadData()
    
    // Real-time midnight rollover check
    const interval = setInterval(() => {
      const currentDay = new Date().getDate()
      if (todayRef.current !== currentDay) {
        todayRef.current = currentDay
        loadData()
      }
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  useRealtimeEvents((payload) => {
    if (payload.type.startsWith('appointment.') || payload.type.startsWith('queue.')) {
      loadData()
    }
  })
  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">Dashboard metrics could not be loaded.</p>
  if (!data) return <p className="p-4 text-sm text-slate-500">Loading dashboard metrics…</p>
  const cards = [['Appointments today', data.appointments.today, `${data.appointments.completion_rate}% completion`], ['Follow-ups due', data.followups.due_today, `${data.followups.conversion_rate}% conversion`], ['Waiting now', data.queue.waiting, `${data.queue.serving} in consultation`], ['Average wait', `${Math.ceil(data.queue.average_wait_seconds / 60)} min`, 'Checked-in patients']]
  return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-slate-500">Live figures computed from clinic records.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value, detail]) => <Card key={String(label)} className="space-y-2 p-5"><span className="text-xs font-medium text-slate-500">{label}</span><p className="text-2xl font-bold">{value}</p><span className="text-xs text-slate-500">{detail}</span></Card>)}</div><div className="grid gap-6 lg:grid-cols-2"><Card className="space-y-3 p-6"><h2 className="font-bold">Appointment performance</h2><p className="text-sm text-slate-600">{data.appointments.total} total appointments · {data.appointments.completion_rate}% completed or scheduled conversion.</p></Card><Card className="space-y-3 p-6"><h2 className="font-bold">Follow-up performance</h2><p className="text-sm text-slate-600">{data.followups.total} total follow-ups · {data.followups.conversion_rate}% completed.</p></Card></div></div>
}
