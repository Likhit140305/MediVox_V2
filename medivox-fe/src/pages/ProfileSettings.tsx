import { useState, useEffect, type FormEvent } from 'react'
import { api } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/shadcn/input'
import { Label } from '../components/shadcn/label'
import { useUIStore } from '../store/uistore'

interface MeDto {
  id: number
  email: string
  full_name: string
  role: 'clinic_admin' | 'doctor' | 'receptionist'
  clinic: number | null
  clinic_name: string | null
  doctor_profile_id?: number | null
  age?: number | null
  gender?: string | null
}

interface DoctorDto {
  id: number
  full_name: string
  degree: string
  specialty: string
  consultation_minutes: number
}

interface ClinicDto {
  id: number
  name: string
  address: string
  clinic_type: string
}

interface ClinicConfigDto {
  working_hours_start: string
  working_hours_end: string
}

interface ProfileSettingsProps {
  user: MeDto
  reloadUser?: () => Promise<void>
}

export default function ProfileSettings({ user, reloadUser }: ProfileSettingsProps) {
  const { addToast } = useUIStore()

  // --- RECEPTIONIST / BASIC USER STATE ---
  const [fullName, setFullName] = useState(user.full_name)
  const [age, setAge] = useState(user.age ? String(user.age) : '')
  const [gender, setGender] = useState(user.gender || 'unspecified')
  const [isUpdatingAccount, setIsUpdatingAccount] = useState(false)

  // --- DOCTOR STATE ---
  const [degree, setDegree] = useState('')
  const [specialty, setSpecialty] = useState('General Practice')
  const [isUpdatingDoctor, setIsUpdatingDoctor] = useState(false)

  // --- ADMIN STATE (CLINIC) ---
  const [clinicName, setClinicName] = useState('')
  const [address, setAddress] = useState('')
  const [clinicType, setClinicType] = useState('multi_doctor')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [isUpdatingClinic, setIsUpdatingClinic] = useState(false)

  useEffect(() => {
    setFullName(user.full_name)
    setAge(user.age ? String(user.age) : '')
    setGender(user.gender || 'unspecified')
  }, [user])

  useEffect(() => {
    if (user.role === 'doctor' && user.doctor_profile_id) {
      const loadDoctorProfile = async () => {
        try {
          const res = await api.get(`/doctors/${user.doctor_profile_id}/`)
          const profile = res.data as DoctorDto
          setDegree(profile.degree || '')
          setSpecialty(profile.specialty || 'General Practice')
        } catch {
          addToast('Could not retrieve doctor profile details.', 'error')
        }
      }
      void loadDoctorProfile()
    }
  }, [user.role, user.doctor_profile_id, addToast])

  useEffect(() => {
    if (user.role === 'clinic_admin' && user.clinic) {
      const loadClinicDetails = async () => {
        try {
          const [clinicRes, configRes] = await Promise.all([
            api.get(`/clinics/${user.clinic}/`),
            api.get(`/clinics/configuration/`)
          ])
          const c = clinicRes.data as ClinicDto
          const conf = configRes.data as ClinicConfigDto
          
          setClinicName(c.name || '')
          setAddress(c.address || '')
          setClinicType(c.clinic_type || 'multi_doctor')
          
          // Formats "09:00:00" to "09:00"
          if (conf.working_hours_start) setStartTime(conf.working_hours_start.substring(0, 5))
          if (conf.working_hours_end) setEndTime(conf.working_hours_end.substring(0, 5))
        } catch {
          addToast('Could not retrieve clinic details.', 'error')
        }
      }
      void loadClinicDetails()
    }
  }, [user.role, user.clinic, addToast])

  const handleUpdateAccount = async (e: FormEvent) => {
    e.preventDefault()
    setIsUpdatingAccount(true)
    try {
      await api.patch('/auth/me/', { 
        full_name: fullName,
        age: age ? parseInt(age, 10) : null,
        gender: gender
      })
      addToast('Profile updated successfully.', 'success')
      if (reloadUser) await reloadUser()
    } catch {
      addToast('Failed to update account details.', 'error')
    } finally {
      setIsUpdatingAccount(false)
    }
  }

  const handleUpdateDoctor = async (e: FormEvent) => {
    e.preventDefault()
    if (!user.doctor_profile_id) return
    setIsUpdatingDoctor(true)
    try {
      // Also update base user stats (age, gender) alongside doctor stats
      await api.patch('/auth/me/', { 
        full_name: fullName,
        age: age ? parseInt(age, 10) : null,
        gender: gender
      })
      await api.patch(`/doctors/${user.doctor_profile_id}/`, {
        degree,
        specialty,
      })
      addToast('Doctor details updated successfully.', 'success')
      if (reloadUser) await reloadUser()
    } catch {
      addToast('Failed to save doctor details.', 'error')
    } finally {
      setIsUpdatingDoctor(false)
    }
  }

  const handleUpdateClinic = async (e: FormEvent) => {
    e.preventDefault()
    if (!user.clinic) return
    setIsUpdatingClinic(true)
    try {
      await api.patch(`/clinics/${user.clinic}/`, {
        name: clinicName,
        address: address,
        clinic_type: clinicType
      })
      await api.patch(`/clinics/configuration/`, {
        working_hours_start: startTime,
        working_hours_end: endTime
      })
      addToast('Clinic details updated successfully.', 'success')
      if (reloadUser) await reloadUser()
    } catch {
      addToast('Failed to save clinic details.', 'error')
    } finally {
      setIsUpdatingClinic(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      
      {/* -----------------------------
          CLINIC ADMIN VIEW
      ----------------------------- */}
      {user.role === 'clinic_admin' && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">About Clinic</h3>
            <p className="text-sm text-slate-500">Manage your clinic's primary information.</p>
          </div>
          <form onSubmit={handleUpdateClinic} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="clinicName">Clinic Name</Label>
              <Input
                id="clinicName"
                type="text"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="address">Clinic Address</Label>
              <textarea
                id="address"
                className="w-full min-h-[80px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter the full address..."
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="clinicType">Clinic Type</Label>
              <select
                id="clinicType"
                value={clinicType}
                onChange={(e) => setClinicType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="single_doctor">Single Doctor Practice</option>
                <option value="multi_doctor">Multi-Doctor Clinic</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="startTime">Opening Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="endTime">Closing Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="default" disabled={isUpdatingClinic}>
                {isUpdatingClinic ? 'Saving...' : 'Update Clinic Info'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* -----------------------------
          DOCTOR VIEW
      ----------------------------- */}
      {user.role === 'doctor' && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">About Doctor</h3>
            <p className="text-sm text-slate-500">Your professional profile details.</p>
          </div>
          <form onSubmit={handleUpdateDoctor} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="docFullName">Full Name</Label>
              <Input
                id="docFullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="docAge">Age</Label>
                <Input
                  id="docAge"
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="docGender">Gender</Label>
                <select
                  id="docGender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="unspecified">Prefer not to say</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="degree">Degree(s)</Label>
              <Input
                id="degree"
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. MBBS, MD"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="specialty">Specialty</Label>
              <Input
                id="specialty"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. General Practice, Pediatrics"
                required
              />
            </div>

            <div className="pt-2">
              <Button type="submit" variant="default" disabled={isUpdatingDoctor}>
                {isUpdatingDoctor ? 'Saving...' : 'Update Doctor Profile'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* -----------------------------
          RECEPTIONIST VIEW
      ----------------------------- */}
      {user.role === 'receptionist' && (
        <Card className="p-6 space-y-5">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">About Me</h3>
            <p className="text-sm text-slate-500">Your personal profile information.</p>
          </div>
          <form onSubmit={handleUpdateAccount} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="recFullName">Full Name</Label>
              <Input
                id="recFullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="recAge">Age</Label>
              <Input
                id="recAge"
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="recGender">Gender</Label>
              <select
                id="recGender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="unspecified">Prefer not to say</option>
              </select>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="default" disabled={isUpdatingAccount}>
                {isUpdatingAccount ? 'Saving...' : 'Update Profile'}
              </Button>
            </div>
          </form>
        </Card>
      )}

    </div>
  )
}
