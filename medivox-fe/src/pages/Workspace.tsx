import { useEffect, useRef, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, CalendarDays, ClipboardList, Clock3, Edit2, RefreshCw, Shield, Sparkles, Users } from 'lucide-react'

import teamIcon from '../../icons/team-svgrepo-com.svg'
import calendarIcon from '../../icons/calendar-alt-svgrepo-com.svg'
import patientsIcon from '../../icons/medical-medicine-health-3-svgrepo-com.svg'
import upgradeIcon from '../../icons/upgrade-svgrepo-com.svg'
import reportsIcon from '../../icons/analysis-chart-data-document-report-statistic-svgrepo-com.svg'
import configIcon from '../../icons/configuration-svgrepo-com.svg'
import settingsIcon from '../../icons/settings-svgrepo-com.svg'
import waitIcon from '../../icons/wait-svgrepo-com.svg'

import { api } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { AmPmTimePicker, formatAmPm } from '../components/ui/AmPmTimePicker'
import { PhoneInput } from '../components/ui/PhoneInput'
import { DateTimePickerAmPm } from '../components/ui/DateTimePickerAmPm'
import AccountMenu from '../components/AccountMenu'
import { CalendarView } from '../components/CalendarView'
import Settings from './Settings'

type Role = 'clinic_admin' | 'doctor' | 'receptionist'

type MeDto = {
  id: number
  email: string
  full_name: string
  role: Role
  clinic_name: string | null
  membership_status?: 'active' | 'invited' | 'suspended' | 'archived'
  is_clinic_admin?: boolean
  is_active?: boolean
  doctor_profile_id?: number | null
}

type TeamSummaryDto = {
  members: MeDto[]
  seat_usage: Array<{
    role: Role
    role_label: string
    active_users: number
    active_invites: number
    limit: number
  }>
  plan: string
  feature_flags: Record<string, boolean>
  clinic_name: string
}

type SubscriptionSummaryDto = {
  clinic_name: string
  subscription_status: string
  trial_ends_at: string
  plan: string
  feature_flags: Record<string, boolean>
  limits: Record<string, number>
  usage: Record<string, number>
  plan_options: Array<{ value: string; label: string }>
}

type AppointmentDto = {
  id: number
  patient: number
  doctor: number
  starts_at: string
  ends_at: string
  reason: string
  status: string
  source: string
}

type QueueTokenDto = {
  id: number
  patient: number
  patient_name?: string
  doctor: number
  service_date: string
  token_number: number
  status: string
  checked_in_at?: string | null
  served_at?: string | null
  is_active: boolean
}

type PatientDto = {
  id: number
  full_name: string
  // abha_number?: string | null
  date_of_birth?: string | null
  gender?: string | null
  preferred_language?: string | null
  notes?: string | null
}

type DoctorDto = {
  id: number
  full_name: string
  specialty: string
  consultation_minutes: number
  max_patients_per_day: number | null
  available_from: string | null
  available_to: string | null
}

type FollowUpDto = {
  id: number
  patient: number
  patient_name?: string
  doctor: number
  doctor_name?: string
  scheduled_for: string
  method: string
  status: string
  notes: string
  outcome?: string
}

type SymptomSummaryDto = {
  id: number
  summary_text: string
  status: string
  confidence: number
  reviewed_by?: string | null
  reviewed_at?: string | null
  encounter?: { patient?: { full_name?: string } | null; doctor?: { full_name?: string } | null } | null
  call_log?: { agent_name?: string; language?: string; direction?: string } | null
}

type CallLogDto = {
  id: number
  patient_name?: string
  direction: string
  agent_name: string
  language: string
  duration_seconds: number
  outcome: string
  occurred_at: string
  transcript: string
}

type ReportTemplateDto = {
  id: number
  name: string
  report_type_display: string
  format_display: string
  allowed_roles_display: string[]
  retention_days: number
}

type ReportExecutionDto = {
  id: number
  template_name: string
  report_type_display: string
  status_display: string
  is_downloadable: boolean
  download_count: number
  signed_download_url?: string | null
}

function unwrapList<T>(payload: unknown): T[] {
  if (!payload || typeof payload !== 'object') {
    return []
  }
  const data = payload as { results?: unknown;[key: string]: unknown }
  if (Array.isArray(data.results)) {
    return data.results as T[]
  }
  return Array.isArray(payload) ? (payload as T[]) : []
}

function formatDateTime(value?: string | null) {
  if (!value) {
    return '—'
  }
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function formatDate(value?: string | null) {
  if (!value) {
    return '—'
  }
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value))
}

function useCurrentUser() {
  const [user, setUser] = useState<MeDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const response = await api.get('/auth/me/')
        if (active) {
          setUser(response.data as MeDto)
        }
      } catch {
        if (active) {
          setUser(null)
          setError('Please login to continue.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return { user, loading, error }
}

function WorkspaceShell({
  user,
  title,
  eyebrow,
  accent,
  nav,
  children,
  hasMultiRole,
  currentView,
  onSwitchView,
}: {
  user: MeDto
  title: string
  eyebrow: string
  accent: string
  nav: Array<{ label: string; href?: string; onClick?: () => void; icon: ReactNode }>
  children: ReactNode
  hasMultiRole?: boolean
  currentView?: string
  onSwitchView?: (view: string) => void
}) {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[256px_1fr]">

        {/* ── Sidebar ─────────────────────────────────────────── */}
        <aside className="sticky top-0 h-screen flex flex-col border-b border-slate-200 bg-white lg:border-b-0 lg:border-r lg:border-slate-200">

          {/* Branding header — small, clean */}
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
              M
            </div>
            <div>
              <p className="text-sm font-bold leading-none text-slate-900">Medivox</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {title}
              </p>
            </div>
          </div>

          {/* Nav links — grow to fill space */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {nav.map((item) => {
              const isActive = item.href ? location.pathname === item.href : false
              return item.href ? (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  <span className={`h-4 w-4 ${isActive ? 'text-slate-700' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <span className="h-4 w-4 text-slate-400">{item.icon}</span>
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* User profile strip — full width, pinned to bottom */}
          <div className="border-t border-slate-100">
            <AccountMenu
              userName={user.full_name}
              userEmail={user.email}
              userRole={user.role}
              align="top"
              hasMultiRole={hasMultiRole}
              currentView={currentView}
              onSwitchView={onSwitchView}
            />
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────── */}
        <main className="space-y-6 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}


function StatPill({ label, value, to }: { label: string; value: string; to?: string }) {
  const content = (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
    </>
  )

  if (to) {
    return (
      <Link to={to} className="block rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100 hover:border-slate-300">
        {content}
      </Link>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      {content}
    </div>
  )
}

type InviteDto = {
  id: number
  email: string
  role: string
  status: string
  created_at: string
}

function AdminConsole({ user, hasMultiRole, currentView, onSwitchView }: { user: MeDto; hasMultiRole?: boolean; currentView?: string; onSwitchView?: (v: string) => void }) {
  const [team, setTeam] = useState<TeamSummaryDto | null>(null)
  const [invites, setInvites] = useState<InviteDto[]>([])
  const [patients, setPatients] = useState<PatientDto[]>([])
  const [subscription, setSubscription] = useState<SubscriptionSummaryDto | null>(null)
  const [reports, setReports] = useState<{ templates: ReportTemplateDto[]; executions: ReportExecutionDto[] }>({ templates: [], executions: [] })
  const [clinicConfig, setClinicConfig] = useState<Record<string, unknown> | null>(null)
  const [isEditingConfig, setIsEditingConfig] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'doctor' | 'receptionist'>('doctor')
  const [upgradePlan, setUpgradePlan] = useState('growth')
  const [status, setStatus] = useState('')
  const [statusVisible, setStatusVisible] = useState(false)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showStatus = (msg: string) => {
    setStatus(msg)
    setStatusVisible(true)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    statusTimerRef.current = setTimeout(() => {
      setStatusVisible(false)
    }, 4000)
  }

  useEffect(() => () => { if (statusTimerRef.current) clearTimeout(statusTimerRef.current) }, [])

  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [teamRes, subscriptionRes, configRes, templatesRes, executionsRes, invitesRes, patientsRes] = await Promise.all([
        api.get('/accounts/team/'),
        api.get('/subscriptions/summary/'),
        api.get('/clinics/configuration/'),
        api.get('/reports/templates/'),
        api.get('/reports/executions/'),
        api.get('/accounts/invites/'),
        api.get('/patients/', { params: { page_size: 50 } }),
      ])
      setTeam(teamRes.data as TeamSummaryDto)
      setInvites(unwrapList<InviteDto>(invitesRes.data))
      setPatients(unwrapList<PatientDto>(patientsRes.data))
      setSubscription(subscriptionRes.data as SubscriptionSummaryDto)
      setClinicConfig((configRes.data ?? null) as Record<string, unknown> | null)
      setReports({ templates: unwrapList<ReportTemplateDto>(templatesRes.data), executions: unwrapList<ReportExecutionDto>(executionsRes.data) })
    } catch {
      showStatus('Could not load admin data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const updateConfigValue = (key: string, value: unknown) => {
    setClinicConfig(prev => prev ? { ...prev, [key]: value } : prev)
  }

  const saveConfig = async (e: FormEvent) => {
    e.preventDefault()
    if (!clinicConfig) return
    try {
      await api.patch('/clinics/configuration/', clinicConfig)
      showStatus('Configuration saved successfully.')
      setIsEditingConfig(false)
      await load()
    } catch {
      showStatus('Failed to save configuration.')
    }
  }

  const sendInvite = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await api.post('/accounts/invites/', { email: inviteEmail, role: inviteRole })
      setInviteEmail('')
      showStatus('Invitation sent.')
      await load()
    } catch {
      showStatus('Could not send invitation. Check seat limits and email availability.')
    }
  }

  const updatePlan = async (plan: string) => {
    try {
      await api.post('/subscriptions/upgrade/', { plan })
      setUpgradePlan(plan)
      await load()
      showStatus(`Subscription switched to ${plan}.`)
    } catch (error: any) {
      if (error.response?.data) {
        showStatus(`Could not change plan: ${JSON.stringify(error.response.data)}`)
      } else {
        showStatus(`Could not change plan: ${error.message}`)
      }
    }
  }

  const toggleMember = async (member: MeDto) => {
    const isActive = member.membership_status === 'active' || member.is_active !== false;
    const endpoint = isActive ? `/accounts/users/${member.id}/deactivate/` : `/accounts/users/${member.id}/reactivate/`
    try {
      await api.post(endpoint)
      showStatus(`${member.full_name} updated.`)
      await load()
    } catch {
      showStatus('Could not update the team member.')
    }
  }

  return (
    <WorkspaceShell
      user={user}
      title="Admin Console"
      eyebrow="Clinic setup, invites, billing, configuration, and reports live here."
      accent="from-slate-950 via-slate-800 to-emerald-700"
      nav={[
        { label: 'Team and invites', href: '/app/team', icon: <img src={teamIcon} alt="Team" className="h-4 w-4 opacity-70" /> },
        { label: 'Calendar', href: '/app/calendar', icon: <img src={calendarIcon} alt="Calendar" className="h-4 w-4 opacity-70" /> },
        { label: 'Patients', href: '/app/patients', icon: <img src={patientsIcon} alt="Patients" className="h-4 w-4 opacity-70" /> },
        { label: 'Billing and upgrade', href: '/app/billing', icon: <img src={upgradeIcon} alt="Billing" className="h-4 w-4 opacity-70" /> },
        { label: 'Reports', href: '/app/reports', icon: <img src={reportsIcon} alt="Reports" className="h-4 w-4 opacity-70" /> },
        { label: 'Configuration', href: '/app/configuration', icon: <img src={configIcon} alt="Configuration" className="h-4 w-4 opacity-70" /> },
        { label: 'AI Settings', href: '/app/ai-settings', icon: <img src={settingsIcon} alt="AI Settings" className="h-4 w-4 opacity-70" /> },
      ]}
      hasMultiRole={hasMultiRole}
      currentView={currentView}
      onSwitchView={onSwitchView}
    >
      {status && (
        <div
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 transition-opacity duration-700"
          style={{ opacity: statusVisible ? 1 : 0 }}
        >
          {status}
        </div>
      )}
      <Routes>
        <Route path="/" element={<Navigate to="team" replace />} />

        <Route path="team" element={
          <div className="grid gap-6">
            <Card className="grid gap-4 p-5 md:grid-cols-4">
              <StatPill label="Clinic" value={subscription?.clinic_name ?? user.clinic_name ?? '—'} to="/app/settings" />
              <StatPill label="Plan" value={subscription?.plan ?? team?.plan ?? 'trial'} to="/app/billing" />
              <StatPill label="Members" value={String(team?.members.length ?? 0)} to="/app/team" />
              <StatPill label="Reports" value={String(reports.templates.length)} to="/app/reports" />
            </Card>

            <div className="grid gap-6 xl:grid-cols-12">

              {/* Left Column: Role Active Counts (3 cols) */}
              <div className="space-y-4 xl:col-span-3">
                <Card className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-950">Active Roles</h3>
                    <button type="button" onClick={() => void load()} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                  {team?.seat_usage.map((entry) => (
                    <div key={entry.role} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-900">{entry.role_label}</p>
                      <p className="mt-1 text-xl font-semibold text-slate-950">
                        {entry.active_users} <span className="text-xs font-medium text-slate-500">Active</span>
                      </p>
                    </div>
                  ))}
                </Card>
              </div>

              {/* Center Column: Invite & Status (4 cols) */}
              <div className="space-y-6 xl:col-span-4">
                <Card className="space-y-4 p-5">
                  <h3 className="text-lg font-semibold text-slate-950">Invite a teammate</h3>
                  <form className="space-y-3" onSubmit={sendInvite}>
                    <input className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" type="email" placeholder="Teammate email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} required />
                    <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={inviteRole} onChange={(event) => setInviteRole(event.target.value as 'doctor' | 'receptionist')}>
                      <option value="doctor">Doctor</option>
                      <option value="receptionist">Receptionist</option>
                    </select>
                    <Button variant="primary" type="submit" className="w-full justify-center">Send invite</Button>
                  </form>
                </Card>

                {/* Status at the bottom of center */}
                <Card className="space-y-4 p-5">
                  <h4 className="text-sm font-semibold text-slate-950">Sent Invitations (Status)</h4>
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {invites.map((invite) => (
                          <tr key={invite.id}>
                            <td className="px-3 py-2">
                              <p className="font-medium text-slate-900 truncate max-w-[150px]" title={invite.email}>{invite.email}</p>
                              <p className="text-[10px] text-slate-500">{invite.role.replace('_', ' ')} • {formatDate(invite.created_at)}</p>
                            </td>
                            <td className="px-3 py-2 text-right">
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${invite.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' : invite.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                                {invite.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {invites.length === 0 && (
                          <tr>
                            <td colSpan={2} className="px-3 py-4 text-center text-slate-500">No pending invites.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>

              {/* Right Column: Members List (5 cols) */}
              <div className="space-y-6 xl:col-span-5">
                <Card className="space-y-4 p-5 h-full">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Team Members</h3>
                    <p className="text-sm text-slate-500">Active users in your clinic.</p>
                  </div>

                  {loading ? <p className="text-sm text-slate-500">Loading team...</p> : null}

                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Member</th>
                          <th className="px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {team?.members.map((member) => (
                          <tr key={member.id}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-slate-900">{member.full_name}</p>
                                {member.is_clinic_admin && (
                                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Admin</span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">{member.email}</p>
                              <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">{member.role.replace('_', ' ')} • {member.membership_status ?? 'active'}</p>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <div className="flex flex-col items-end gap-1.5">
                                {member.role !== 'clinic_admin' && (() => {
                                  const isActive = member.membership_status === 'active' || member.is_active !== false;
                                  return (
                                    <Button size="sm" variant={isActive ? 'secondary' : 'primary'} onClick={() => void toggleMember(member)} className="w-full justify-center text-xs">
                                      {isActive ? 'Deactivate' : 'Reactivate'}
                                    </Button>
                                  )
                                })()}
                                {member.role === 'doctor' && member.membership_status === 'active' && (
                                  <Button size="sm" variant="secondary" className="w-full justify-center text-xs" onClick={async () => {
                                    try {
                                      await api.post(`/auth/users/${member.id}/toggle-admin/`)
                                      await load()
                                    } catch (e) {
                                      showStatus('Failed to toggle admin rights.')
                                    }
                                  }}>
                                    {member.is_clinic_admin ? 'Revoke Admin' : 'Make Admin'}
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>

            </div>
          </div>
        } />

        <Route path="calendar" element={
          <div className="max-w-6xl">
            <CalendarView showBookButton={false} user={user} />
          </div>
        } />

        <Route path="patients" element={
          <div className="max-w-4xl">
            <Card className="space-y-4 p-5" id="patients">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Patient directory</h3>
                  <p className="text-sm text-slate-500">All registered patients across the clinic.</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => void load()}>Refresh</Button>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Language</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {patients.map((patient) => (
                      <tr key={patient.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{patient.full_name}</td>
                        <td className="px-4 py-3 text-slate-600">{patient.phone_number}</td>
                        <td className="px-4 py-3 text-slate-600">{patient.preferred_language ?? '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{patient.created_at ? new Date(patient.created_at).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                    {patients.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-slate-500">No patients registered yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        } />

        <Route path="billing" element={
          <div className="max-w-3xl">
            <Card className="space-y-4 p-5" id="billing">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Billing and upgrade</h3>
                <p className="text-sm text-slate-500">Switch plans and review current seat usage.</p>
              </div>
              <div className="grid gap-3">
                {subscription?.plan_options?.map((plan) => (
                  <button key={plan.value} type="button" onClick={() => void updatePlan(plan.value)} className={`rounded-2xl border px-4 py-3 text-left transition ${upgradePlan === plan.value ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                    <p className="font-semibold text-slate-950">{plan.label}</p>
                    <p className="text-sm text-slate-500">Activate the {plan.value} subscription for this clinic.</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">Trial ends on {formatDate(subscription?.trial_ends_at)}</p>
            </Card>
          </div>
        } />

        <Route path="configuration" element={
          <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
            <div className="space-y-6">
              <Card className="space-y-4 p-5" id="configuration">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Clinic configuration</h3>
                    <p className="text-sm text-slate-500">Manage global AI and workflow settings.</p>
                  </div>
                  {!isEditingConfig && (
                    <button type="button" onClick={() => setIsEditingConfig(true)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                      <Edit2 className="h-4 w-4" /> Edit
                    </button>
                  )}
                </div>

                {clinicConfig ? (
                  isEditingConfig ? (
                    <form onSubmit={saveConfig} className="space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        {/* Toggles */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Features</h4>

                          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100 cursor-pointer">
                            <div>
                              <p className="text-sm font-medium text-slate-900">Enable AI Features</p>
                              <p className="text-xs text-slate-500">Core AI functionalities</p>
                            </div>
                            <input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600" checked={Boolean(clinicConfig.ai_enabled)} onChange={(e) => updateConfigValue('ai_enabled', e.target.checked)} />
                          </label>

                          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100 cursor-pointer">
                            <div>
                              <p className="text-sm font-medium text-slate-900">AI Voice Calling</p>
                              <p className="text-xs text-slate-500">Automated patient outreach</p>
                            </div>
                            <input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600" checked={Boolean(clinicConfig.ai_voice_enabled)} onChange={(e) => updateConfigValue('ai_voice_enabled', e.target.checked)} />
                          </label>

                          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100 cursor-pointer">
                            <div>
                              <p className="text-sm font-medium text-slate-900">AI Transcripts</p>
                              <p className="text-xs text-slate-500">Consultation speech-to-text</p>
                            </div>
                            <input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600" checked={Boolean(clinicConfig.ai_transcription_enabled)} onChange={(e) => updateConfigValue('ai_transcription_enabled', e.target.checked)} />
                          </label>
                        </div>

                        {/* Inputs */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Preferences</h4>

                          <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">AI Default Language</label>
                            <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={String(clinicConfig.ai_default_language || 'en')} onChange={(e) => updateConfigValue('ai_default_language', e.target.value)}>
                              <option value="en">English</option>
                              <option value="hi">Hindi</option>
                              <option value="es">Spanish</option>
                              <option value="fr">French</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Consultation Minutes (Default)</label>
                            <input type="number" min="5" max="120" step="5" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={Number(clinicConfig.default_consultation_minutes || 15)} onChange={(e) => updateConfigValue('default_consultation_minutes', parseInt(e.target.value, 10))} />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Timezone</label>
                            <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={String(clinicConfig.timezone || 'UTC')} onChange={(e) => updateConfigValue('timezone', e.target.value)}>
                              <option value="UTC">UTC</option>
                              <option value="Asia/Kolkata">Indian (IST)</option>
                              <option value="America/New_York">Eastern (EST)</option>
                              <option value="Europe/London">London (GMT)</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 justify-end border-t border-slate-100 pt-5">
                        <button type="button" onClick={() => { setIsEditingConfig(false); void load(); }} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
                        <Button variant="primary" type="submit">Save Changes</Button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {Object.entries(clinicConfig).slice(0, 8).map(([key, value]) => {
                        let displayValue = String(value)
                        if (key === 'timezone' && displayValue === 'UTC') displayValue = 'Indian (IST)'
                        return (
                          <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{key.replace(/_/g, ' ')}</p>
                            <p className="mt-1 text-sm font-medium text-slate-900">{displayValue}</p>
                          </div>
                        )
                      })}
                    </div>
                  )
                ) : (
                  <p className="text-sm text-slate-500">Loading configuration...</p>
                )}
              </Card>
            </div>
            <div className="space-y-6">

              <Card className="space-y-4 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Reports snapshot</h3>
                <div className="space-y-3">
                  {reports.templates.slice(0, 3).map((template) => (
                    <div key={template.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="font-medium text-slate-900">{template.name}</p>
                      <p className="text-sm text-slate-500">{template.report_type_display} · {template.format_display}</p>
                      <p className="text-xs text-slate-500">Roles: {template.allowed_roles_display.join(', ')}</p>
                    </div>
                  ))}
                </div>
                <Link to="/app/reports" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  Open reports <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </div>
          </div>
        } />

        <Route path="ai-settings" element={
          <div className="max-w-6xl">
            <Settings />
          </div>
        } />
      </Routes>
    </WorkspaceShell>
  )
}

function ReceptionDesk({ user, hasMultiRole, currentView, onSwitchView }: { user: MeDto; hasMultiRole?: boolean; currentView?: string; onSwitchView?: (v: string) => void }) {
  const [patients, setPatients] = useState<PatientDto[]>([])
  const [doctors, setDoctors] = useState<DoctorDto[]>([])
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [queue, setQueue] = useState<QueueTokenDto[]>([])
  const [followups, setFollowups] = useState<FollowUpDto[]>([])
  const [status, setStatus] = useState('')
  const [booking, setBooking] = useState({ patient: '', doctor: '', starts_at: '', ends_at: '', reason: 'Consultation' })
  const [followupDraft, setFollowupDraft] = useState({ patient: '', doctor: '', scheduled_for: '', method: 'call', notes: '' })

  const load = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const [patientsRes, doctorsRes, appointmentsRes, queueRes, followupsRes] = await Promise.all([
        api.get('/patients/', { params: { page_size: 50 } }),
        api.get('/doctors/', { params: { page_size: 50 } }),
        api.get('/appointments/', { params: { starts_at_after: new Date().toISOString().split('T')[0], page_size: 50 } }),
        api.get('/queue/', { params: { service_date: today, page_size: 50 } }),
        api.get('/followups/followups/', { params: { status: 'pending', page_size: 50 } }),
      ])
      setPatients(unwrapList<PatientDto>(patientsRes.data))
      setDoctors(unwrapList<DoctorDto>(doctorsRes.data))
      setAppointments(unwrapList<AppointmentDto>(appointmentsRes.data))
      setQueue(unwrapList<QueueTokenDto>(queueRes.data))
      setFollowups(unwrapList<FollowUpDto>(followupsRes.data))
      if (!booking.doctor && unwrapList<DoctorDto>(doctorsRes.data)[0]) {
        setBooking((current) => ({ ...current, doctor: String(unwrapList<DoctorDto>(doctorsRes.data)[0].id) }))
      }
      if (!booking.patient && unwrapList<PatientDto>(patientsRes.data)[0]) {
        setBooking((current) => ({ ...current, patient: String(unwrapList<PatientDto>(patientsRes.data)[0].id) }))
      }
    } catch {
      setStatus('Could not load reception data.')
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const patientOptions = useMemo(() => patients.map((patient) => ({ value: String(patient.id), label: patient.full_name })), [patients])
  const doctorOptions = useMemo(() => doctors.map((doctor) => ({ value: String(doctor.id), label: `Dr. ${doctor.full_name}` })), [doctors])

  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  const minDateTime = now.toISOString().slice(0, 16)

  const createBooking = async (event: FormEvent) => {
    event.preventDefault()
    setStatus('')
    try {
      await api.post('/appointments/', {
        patient: Number(booking.patient),
        doctor: Number(booking.doctor),
        starts_at: booking.starts_at ? new Date(booking.starts_at).toISOString() : '',
        ends_at: booking.ends_at ? new Date(booking.ends_at).toISOString() : '',
        reason: booking.reason,
        source: 'front_desk',
      })
      setStatus('Appointment booked.')
      await load()
    } catch (error: any) {
      if (error.response?.data?.non_field_errors) {
        setStatus(`Booking failed: ${error.response.data.non_field_errors.join(' ')}`)
      } else {
        setStatus('Could not book the appointment.')
      }
    }
  }

  const cancelAppointment = async (id: number) => {
    try {
      await api.patch(`/appointments/${id}/`, { status: 'cancelled' })
      setStatus('Appointment cancelled.')
      await load()
    } catch {
      setStatus('Could not cancel the appointment.')
    }
  }

  const checkInAppointment = async (id: number) => {
    try {
      await api.post(`/appointments/${id}/check_in/`)
      setStatus('Appointment checked in.')
      await load()
    } catch (error: any) {
      if (error.response?.data?.detail) {
        setStatus(`Check-in failed: ${error.response.data.detail}`)
      } else {
        setStatus('Could not check in the appointment.')
      }
    }
  }

  const createFollowUp = async (event: FormEvent) => {
    event.preventDefault()
    setStatus('')
    try {
      await api.post('/followups/followups/', {
        patient: Number(followupDraft.patient),
        doctor: Number(followupDraft.doctor),
        scheduled_for: followupDraft.scheduled_for,
        method: followupDraft.method,
        notes: followupDraft.notes,
      })
      setStatus('Follow-up scheduled.')
      await load()
    } catch {
      setStatus('Could not create the follow-up.')
    }
  }

  const checkInNext = async () => {
    const nextWaiting = queue.find((item) => item.status === 'waiting')
    if (!nextWaiting) {
      setStatus('No waiting token found.')
      return
    }
    try {
      await api.post(`/queue/${nextWaiting.id}/check_in/`)
      setStatus(`Token ${nextWaiting.token_number} checked in.`)
      await load()
    } catch {
      setStatus('Could not check in the token.')
    }
  }

  const callNext = async () => {
    const firstDoctor = doctors[0]
    if (!firstDoctor) {
      setStatus('Load doctors before calling the queue.')
      return
    }
    try {
      await api.post('/queue/call_next/', { doctor: firstDoctor.id, service_date: new Date().toISOString().slice(0, 10) })
      setStatus(`Called next patient for Dr. ${firstDoctor.full_name}.`)
      await load()
    } catch {
      setStatus('Could not call the next token.')
    }
  }

  const [newPatientDraft, setNewPatientDraft] = useState({ full_name: '', preferred_language: 'English', phone_number: '' })
  const [phoneDialCode, setPhoneDialCode] = useState('+91')
  const [patientError, setPatientError] = useState('')

  const createPatient = async (event: FormEvent) => {
    event.preventDefault()
    setPatientError('')
    setStatus('')
    try {
      await api.post('/patients/', { ...newPatientDraft, phone: `${phoneDialCode}${newPatientDraft.phone_number}` })
      setStatus('Patient created successfully.')
      setNewPatientDraft({ full_name: '', preferred_language: 'English', phone_number: '' })
      setPhoneDialCode('+91')
      await load()
    } catch (error: any) {
      if (!error.response || error.response.status >= 500) {
        setPatientError("Sorry, couldn't create patient, try again after sometime.")
      } else if (error.response.status === 400) {
        const data = error.response.data
        if (data?.phone) {
          setPatientError("Invalid phone number. Please check the format.")
          // } else if (data?.abha_number) {
          //   setPatientError("Invalid ABHA number. Please ensure it is correct.")
        } else if (data?.full_name) {
          setPatientError("Please provide a valid full name.")
        } else {
          setPatientError("Please check the provided details and try again.")
        }
      } else {
        setPatientError("Sorry, couldn't create patient, try again after sometime.")
      }
    }
  }

  return (
    <WorkspaceShell
      user={user}
      title="Reception Desk"
      accent="from-cyan-950 via-slate-900 to-teal-700"
      nav={[
        { label: 'Patient directory', href: '/app/patients', icon: <img src={patientsIcon} alt="Patient directory" className="h-4 w-4 opacity-70" /> },
        { label: 'Booking', href: '/app/booking', icon: <img src={calendarIcon} alt="Booking" className="h-4 w-4 opacity-70" /> },
        { label: 'Live queue', href: '/app/queue', icon: <img src={waitIcon} alt="Live queue" className="h-4 w-4 opacity-70" /> },
        { label: 'Follow-ups', href: '/app/followups', icon: <img src={reportsIcon} alt="Follow-ups" className="h-4 w-4 opacity-70" /> },
      ]}
      hasMultiRole={hasMultiRole}
      currentView={currentView}
      onSwitchView={onSwitchView}
    >
      {status && <div className="rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">{status}</div>}

      <Routes>
        <Route path="/" element={<Navigate to="patients" replace />} />

        <Route path="patients" element={
          <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
            <div className="space-y-6">
              <Card className="grid gap-4 p-5 md:grid-cols-4">
                <StatPill label="Patients" value={String(patients.length)} to="/app/patients" />
                <StatPill label="Appointments" value={String(appointments.filter(a => a.status !== 'cancelled').length)} to="/app/booking" />
                <StatPill label="Queue" value={String(queue.length)} to="/app/queue" />
                <StatPill label="Follow-ups" value={String(followups.length)} to="/app/followups" />
              </Card>

              <Card className="space-y-4 p-5" id="patients">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Patient directory</h3>
                    <p className="text-sm text-slate-500">Search-ready patient list for front desk operations.</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => void load()}>Refresh</Button>
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Patient</th>
                        {/*<th className="px-4 py-3">ABHA</th>*/}
                        <th className="px-4 py-3">Language</th>
                        <th className="px-4 py-3">Last seen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {patients.map((patient) => {
                        const lastSeenAppt = appointments
                          .filter(a => a.patient === patient.id && a.status === 'completed')
                          .sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime())[0]

                        return (
                          <tr key={patient.id}>
                            <td className="px-4 py-3 font-medium text-slate-900">{patient.full_name}</td>
                            {/*<td className="px-4 py-3 text-slate-600">{patient.abha_number ?? '—'}</td>*/}
                            <td className="px-4 py-3 text-slate-600">{patient.preferred_language ?? '—'}</td>
                            <td className="px-4 py-3 text-slate-600">{lastSeenAppt ? formatDateTime(lastSeenAppt.starts_at) : 'Never'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="space-y-4 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Add new patient</h3>
                <form className="space-y-3" onSubmit={createPatient}>
                  <input className="w-full rounded-xl border border-slate-300 px-3 py-2" placeholder="Full name (e.g. Priya Sharma)" value={newPatientDraft.full_name} onChange={(e) => setNewPatientDraft((curr) => ({ ...curr, full_name: e.target.value }))} required />
                  <PhoneInput
                    dialCode={phoneDialCode}
                    number={newPatientDraft.phone_number}
                    onDialCodeChange={setPhoneDialCode}
                    onNumberChange={(n) => setNewPatientDraft((curr) => ({ ...curr, phone_number: n }))}
                    placeholder="98765 43210"
                    required
                  />
                  <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={newPatientDraft.preferred_language} onChange={(e) => setNewPatientDraft((curr) => ({ ...curr, preferred_language: e.target.value }))}>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Kannada">Kannada</option>
                  </select>
                  {patientError && <p className="text-sm text-red-600 font-medium">{patientError}</p>}
                  <Button variant="primary" type="submit" className="w-full justify-center">Create patient</Button>
                </form>
              </Card>
            </div>
          </div>
        } />

        <Route path="booking" element={
          <div className="max-w-2xl">
            <Card className="space-y-4 p-5" id="booking">
              <h3 className="text-lg font-semibold text-slate-950">Booking</h3>
              <form className="space-y-3" onSubmit={createBooking}>
                <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={booking.patient} onChange={(event) => setBooking((current) => ({ ...current, patient: event.target.value }))} required>
                  <option value="" disabled>Select a patient</option>
                  {patientOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={booking.doctor} onChange={(event) => setBooking((current) => ({ ...current, doctor: event.target.value }))} required>
                  <option value="" disabled>Select a doctor</option>
                  {doctorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <label className="block">
                  <span className="text-sm text-slate-600 font-medium mb-1 block">Start Time</span>
                  <DateTimePickerAmPm min={minDateTime} value={booking.starts_at} onChange={(val) => setBooking((current) => ({ ...current, starts_at: val }))} required />
                </label>
                <label className="block">
                  <span className="text-sm text-slate-600 font-medium mb-1 block">End Time</span>
                  <DateTimePickerAmPm min={booking.starts_at || minDateTime} value={booking.ends_at} onChange={(val) => setBooking((current) => ({ ...current, ends_at: val }))} required />
                </label>
                <input className="w-full rounded-xl border border-slate-300 px-3 py-2" value={booking.reason} onChange={(event) => setBooking((current) => ({ ...current, reason: event.target.value }))} placeholder="Reason for visit" />
                <Button variant="primary" type="submit" className="w-full justify-center" disabled={!booking.patient || !booking.doctor}>Book appointment</Button>
              </form>
            </Card>
          </div>
        } />

        <Route path="followups" element={
          <div className="max-w-2xl">
            <Card className="space-y-4 p-5" id="followups">
              <h3 className="text-lg font-semibold text-slate-950">Follow-ups and communication</h3>
              <form className="space-y-3" onSubmit={createFollowUp}>
                <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={followupDraft.patient} onChange={(event) => setFollowupDraft((current) => ({ ...current, patient: event.target.value }))} required>
                  <option value="" disabled>Select a patient</option>
                  {patientOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={followupDraft.doctor} onChange={(event) => setFollowupDraft((current) => ({ ...current, doctor: event.target.value }))} required>
                  <option value="" disabled>Select a doctor</option>
                  {doctorOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <label className="block">
                  <span className="text-sm text-slate-600 font-medium mb-1 block">Scheduled For</span>
                  <DateTimePickerAmPm min={minDateTime} value={followupDraft.scheduled_for} onChange={(val) => setFollowupDraft((current) => ({ ...current, scheduled_for: val }))} required />
                </label>
                <select className="w-full rounded-xl border border-slate-300 px-3 py-2" value={followupDraft.method} onChange={(event) => setFollowupDraft((current) => ({ ...current, method: event.target.value }))}>
                  <option value="call">Call</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="sms">SMS</option>
                  <option value="email">Email</option>
                </select>
                <textarea className="min-h-24 w-full rounded-xl border border-slate-300 px-3 py-2" value={followupDraft.notes} onChange={(event) => setFollowupDraft((current) => ({ ...current, notes: event.target.value }))} placeholder="Communication notes" />
                <Button variant="primary" type="submit" className="w-full justify-center" disabled={!followupDraft.patient || !followupDraft.doctor}>Create follow-up</Button>
              </form>
            </Card>
          </div>
        } />

        <Route path="queue" element={
          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
            <div className="space-y-6">
              <Card className="space-y-4 p-5" id="queue">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">Live queue</h3>
                    <p className="text-sm text-slate-500">Check-in and call-next actions hit queue endpoints directly.</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => void load()}>Refresh</Button>
                </div>
                <div className="space-y-3">
                  {queue.slice(0, 6).map((token) => (
                    <div key={token.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-950">Token {token.token_number}</p>
                          <p className="text-sm text-slate-500">{token.status} · {formatDate(token.service_date)}</p>
                        </div>
                        <Button size="sm" variant="secondary" onClick={async () => {
                          try {
                            await api.post(`/queue/${token.id}/check_in/`)
                            setStatus(`Token ${token.token_number} checked in.`)
                            await load()
                          } catch {
                            setStatus('Could not check in that token.')
                          }
                        }}>Check in</Button>
                      </div>
                    </div>
                  ))}
                  {queue.length === 0 && <p className="text-sm text-slate-500">The queue is currently empty.</p>}
                </div>
                <Button variant="secondary" className="w-full justify-center" onClick={() => void checkInNext()}>
                  Check in next waiting
                </Button>
                <Button variant="primary" className="w-full justify-center" onClick={() => void callNext()}>
                  Call next
                </Button>
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="space-y-4 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Today’s appointments</h3>
                <div className="space-y-3">
                  {appointments.filter(a => a.status === 'scheduled' && new Date() <= new Date(a.ends_at)).slice(0, 6).map((appointment) => (
                    <div key={appointment.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-950">{appointment.reason}</p>
                          <p className="text-sm text-slate-500">{formatDateTime(appointment.starts_at)} · {appointment.status}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          {appointment.status === 'scheduled' && (
                            <Button variant="primary" size="sm" onClick={() => void checkInAppointment(appointment.id)}>Check In</Button>
                          )}
                          {appointment.status !== 'cancelled' && (
                            <Button variant="outline" size="sm" onClick={() => void cancelAppointment(appointment.id)}>Cancel</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments today.</p>}
                </div>
              </Card>

              <Card className="space-y-4 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Recent follow-ups</h3>
                <div className="space-y-3">
                  {followups.slice(0, 5).map((followup) => (
                    <div key={followup.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="font-semibold text-slate-950">{followup.method} · {followup.status}</p>
                      <p className="text-sm text-slate-500">{formatDateTime(followup.scheduled_for)}</p>
                      <p className="mt-2 text-sm text-slate-600">{followup.notes || 'No notes yet.'}</p>
                    </div>
                  ))}
                  {followups.length === 0 && <p className="text-sm text-slate-500">No recent follow-ups.</p>}
                </div>
              </Card>
            </div>
          </div>
        } />
      </Routes>
    </WorkspaceShell>
  )
}

function DoctorWorkspace({ user, hasMultiRole, currentView, onSwitchView }: { user: MeDto; hasMultiRole?: boolean; currentView?: string; onSwitchView?: (v: string) => void }) {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [queue, setQueue] = useState<QueueTokenDto[]>([])
  const [patients, setPatients] = useState<PatientDto[]>([])
  const [symptoms, setSymptoms] = useState<SymptomSummaryDto[]>([])
  const [callLogs, setCallLogs] = useState<CallLogDto[]>([])

  const [maxPatients, setMaxPatients] = useState('')
  const [availFrom, setAvailFrom] = useState('')
  const [availTo, setAvailTo] = useState('')
  const [lunchFrom, setLunchFrom] = useState('')
  const [lunchTo, setLunchTo] = useState('')

  const [status, setStatus] = useState('')
  const [statusVisible, setStatusVisible] = useState(false)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showStatus = (msg: string) => {
    setStatus(msg)
    setStatusVisible(true)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    statusTimerRef.current = setTimeout(() => {
      setStatusVisible(false)
    }, 4000)
  }

  useEffect(() => () => { if (statusTimerRef.current) clearTimeout(statusTimerRef.current) }, [])

  const load = async () => {
    const today = new Date().toISOString().split('T')[0]
    const [appointmentsRes, queueRes, patientsRes, symptomsRes, callsRes] = await Promise.allSettled([
      api.get('/appointments/', { params: { page_size: 50 } }),
      api.get('/queue/', { params: { service_date: today, page_size: 50 } }),
      api.get('/patients/', { params: { page_size: 50 } }),
      api.get('/clinical/symptom-summaries/', { params: { page_size: 50 } }),
      api.get('/ai/call-logs/', { params: { page_size: 50 } }),
    ])
    if (appointmentsRes.status === 'fulfilled') setAppointments(unwrapList<AppointmentDto>(appointmentsRes.value.data))
    if (queueRes.status === 'fulfilled') setQueue(unwrapList<QueueTokenDto>(queueRes.value.data))
    if (patientsRes.status === 'fulfilled') setPatients(unwrapList<PatientDto>(patientsRes.value.data))
    if (symptomsRes.status === 'fulfilled') setSymptoms(unwrapList<SymptomSummaryDto>(symptomsRes.value.data))
    if (callsRes.status === 'fulfilled') setCallLogs(unwrapList<CallLogDto>(callsRes.value.data))

    const anyFailed = [appointmentsRes, queueRes, patientsRes, symptomsRes, callsRes].some(r => r.status === 'rejected')
    if (anyFailed) showStatus('Some data could not be loaded. Showing available data.')

    if (user.doctor_profile_id) {
      try {
        const profileRes = await api.get(`/doctors/${user.doctor_profile_id}/`)
        const profile = profileRes.data as DoctorDto & { lunch_from?: string, lunch_to?: string }
        setMaxPatients(profile.max_patients_per_day ? String(profile.max_patients_per_day) : '')
        setAvailFrom(profile.available_from ? profile.available_from.substring(0, 5) : '')
        setAvailTo(profile.available_to ? profile.available_to.substring(0, 5) : '')
        setLunchFrom(profile.lunch_from ? profile.lunch_from.substring(0, 5) : '')
        setLunchTo(profile.lunch_to ? profile.lunch_to.substring(0, 5) : '')
      } catch {
        // Ignore if profile can't be fetched separately
      }
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const markSeen = async (token: QueueTokenDto) => {
    try {
      await api.post(`/queue/${token.id}/mark_seen/`)
      showStatus(`Token ${token.token_number} marked seen.`)
      await load()
    } catch {
      showStatus('Could not mark the token as seen.')
    }
  }

  const handleMarkOver = async (appointmentId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    const notes = window.prompt("Enter clinical notes for this patient's visit (optional):")
    if (notes === null) return // Cancelled

    try {
      await api.post(`/appointments/${appointmentId}/complete/`, { notes })
      showStatus('Appointment marked over and details saved.')
      await load() // refresh calendar
    } catch {
      showStatus('Could not complete the appointment.')
    }
  }

  const reviewSummary = async (summaryId: number, action: 'approve' | 'reject') => {
    try {
      await api.post(`/clinical/symptom-summaries/${summaryId}/${action}/`)
      showStatus(`Symptom summary ${action}d.`)
      await load()
    } catch {
      showStatus('Could not update the symptom summary.')
    }
  }

  const downloadReport = async (patientId: number, patientName: string) => {
    try {
      const response = await api.get(`/patients/${patientId}/report/`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${patientName.replace(/\s+/g, '_')}_Report.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      showStatus(`Report downloaded for ${patientName}.`)
    } catch {
      showStatus(`Could not download report for ${patientName}.`)
    }
  }

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault()
    if (!user.doctor_profile_id) return
    try {
      await api.patch(`/doctors/${user.doctor_profile_id}/`, {
        max_patients_per_day: maxPatients ? parseInt(maxPatients, 10) : null,
        available_from: availFrom || null,
        available_to: availTo || null,
        lunch_from: lunchFrom || null,
        lunch_to: lunchTo || null,
      })
      showStatus('Settings saved successfully.')
      await load()
    } catch {
      showStatus('Could not save settings. Please ensure available hours are valid.')
    }
  }

  return (
    <WorkspaceShell
      user={user}
      title="Doctor Workspace"
      eyebrow="Today’s calendar, personal queue, patient charts, and AI history are grouped here."
      accent="from-indigo-950 via-slate-900 to-sky-700"
      nav={[
        { label: 'Calendar', href: '/app/calendar', icon: <img src={calendarIcon} alt="Calendar" className="h-4 w-4 opacity-70" /> },
        { label: 'Personal queue', href: '/app/queue', icon: <img src={waitIcon} alt="Personal queue" className="h-4 w-4 opacity-70" /> },
        { label: 'Patient chart', href: '/app/patients', icon: <img src={patientsIcon} alt="Patient chart" className="h-4 w-4 opacity-70" /> },
        { label: 'AI summaries', href: '/app/ai', icon: <Sparkles className="h-4 w-4" /> },
        { label: 'Settings', href: '/app/settings', icon: <img src={settingsIcon} alt="Settings" className="h-4 w-4 opacity-70" /> },
      ]}
      hasMultiRole={hasMultiRole}
      currentView={currentView}
      onSwitchView={onSwitchView}
    >
      {status && (
        <div
          className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800 transition-opacity duration-700"
          style={{ opacity: statusVisible ? 1 : 0 }}
        >
          {status}
        </div>
      )}

      <Routes>
        <Route path="/" element={<Navigate to="calendar" replace />} />

        <Route path="calendar" element={
          <div className="max-w-6xl">
            <CalendarView showBookButton={false} onMarkOver={handleMarkOver} user={user} />
          </div>
        } />

        <Route path="queue" element={
          <div className="max-w-2xl">
            <Card className="space-y-4 p-5" id="queue">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Personal queue</h3>
                <p className="text-sm text-slate-500">Mark the next patient as seen from your own queue.</p>
              </div>
              <div className="space-y-3">
                {queue.slice(0, 6).map((token) => (
                  <div key={token.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">Token {token.token_number} - {token.patient?.full_name}</p>
                        <p className="text-sm text-slate-500">{token.status}</p>
                      </div>
                      {token.status !== 'seen' && (
                        <Button size="sm" variant="secondary" onClick={() => void markSeen(token)}>Mark seen</Button>
                      )}
                    </div>
                  </div>
                ))}
                {queue.length === 0 && <p className="text-sm text-slate-500">Your personal queue is currently empty.</p>}
              </div>
            </Card>
          </div>
        } />

        <Route path="patients" element={
          <div className="max-w-4xl">
            <Card className="space-y-4 p-5" id="patients">
              <h3 className="text-lg font-semibold text-slate-950">Patient chart</h3>
              {patients.length === 0 ? (
                <p className="text-sm text-slate-500">No patients found. Patients you have encountered will appear here.</p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {patients.slice(0, 6).map((patient) => (
                    <div key={patient.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
                      <div>
                        <p className="font-semibold text-slate-950">{patient.full_name}</p>
                        <p className="text-sm text-slate-500">Language: {patient.preferred_language ?? '—'}</p>
                        {patient.phone && <p className="text-sm text-slate-500">Phone: {patient.phone}</p>}
                      </div>
                      <div className="mt-4">
                        <Button size="sm" variant="secondary" className="w-full justify-center" onClick={() => void downloadReport(patient.id, patient.full_name)}>
                          Download Report
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        } />

        <Route path="ai" element={
          <div className="max-w-4xl">
            <Card className="space-y-4 p-5" id="ai">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">AI symptom summaries and history</h3>
                <p className="text-sm text-slate-500">Review generated summaries and the related call history.</p>
              </div>
              <div className="space-y-3">
                {symptoms.slice(0, 5).map((summary) => (
                  <div key={summary.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-slate-950">{summary.encounter?.patient?.full_name ?? 'Unknown patient'}</p>
                    <p className="mt-1 text-sm text-slate-600">{summary.summary_text}</p>
                    <p className="mt-2 text-xs text-slate-500">Status: {summary.status} · Confidence: {Math.round(summary.confidence * 100)}%</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {summary.status === 'pending' && (
                        <>
                          <Button size="sm" variant="primary" onClick={() => void reviewSummary(summary.id, 'approve')}>Approve</Button>
                          <Button size="sm" variant="secondary" onClick={() => void reviewSummary(summary.id, 'reject')}>Reject</Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        } />

        <Route path="settings" element={
          <div className="max-w-2xl">
            <Card className="space-y-4 p-5" id="settings">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">Availability settings</h3>
                <p className="text-sm text-slate-500">Configure your working hours and daily patient capacity.</p>
              </div>
              <form onSubmit={saveSettings} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Max patients per day</label>
                  <input type="number" min="1" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" value={maxPatients} onChange={(e) => setMaxPatients(e.target.value)} placeholder="e.g. 20 (leave blank for unlimited)" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Available from</label>
                    <AmPmTimePicker value={availFrom} onChange={setAvailFrom} />
                    <p className="mt-1 text-xs text-slate-400">Current: {formatAmPm(availFrom) || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Available to</label>
                    <AmPmTimePicker value={availTo} onChange={setAvailTo} />
                    <p className="mt-1 text-xs text-slate-400">Current: {formatAmPm(availTo) || 'Not set'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Lunch from</label>
                    <AmPmTimePicker value={lunchFrom} onChange={setLunchFrom} />
                    <p className="mt-1 text-xs text-slate-400">Current: {formatAmPm(lunchFrom) || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Lunch to</label>
                    <AmPmTimePicker value={lunchTo} onChange={setLunchTo} />
                    <p className="mt-1 text-xs text-slate-400">Current: {formatAmPm(lunchTo) || 'Not set'}</p>
                  </div>
                </div>
                <Button variant="primary" type="submit">Save settings</Button>
              </form>
            </Card>
          </div>
        } />
      </Routes>
    </WorkspaceShell>
  )
}

export default function WorkspaceRouter() {
  const { user, loading, error } = useCurrentUser()
  const [activeView, setActiveView] = useState<string | null>(null)

  useEffect(() => {
    if (user && !activeView) {
      setActiveView(user.role)
    }
  }, [user, activeView])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Loading workspace...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 text-slate-700">
        <Card className="max-w-md space-y-4 p-6 text-center">
          <p className="text-lg font-semibold text-slate-950">Session required</p>
          <p className="text-sm text-slate-500">{error || 'Please login to view your workspace.'}</p>
          <div className="flex justify-center gap-3">
            <Link to="/login" className="inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Login</Link>
            <Link to="/" className="inline-flex items-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Landing page</Link>
          </div>
        </Card>
      </div>
    )
  }

  const hasMultiRole = user.role === 'doctor' && user.is_clinic_admin
  const currentView = activeView || user.role

  const workspaceProps = {
    user,
    hasMultiRole,
    currentView,
    onSwitchView: setActiveView
  }

  if (currentView === 'clinic_admin') {
    return <AdminConsole {...workspaceProps} />
  }

  if (currentView === 'doctor') {
    return <DoctorWorkspace {...workspaceProps} />
  }

  return <ReceptionDesk {...workspaceProps} />
}