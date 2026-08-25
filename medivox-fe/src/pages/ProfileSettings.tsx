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
  clinic_name: string | null
  doctor_profile_id?: number | null
}

interface DoctorDto {
  id: number
  full_name: string
  specialty: string
  consultation_minutes: number
}

interface ProfileSettingsProps {
  user: MeDto
  reloadUser?: () => Promise<void>
}

export default function ProfileSettings({ user, reloadUser }: ProfileSettingsProps) {
  const [fullName, setFullName] = useState(user.full_name)
  const [isUpdatingAccount, setIsUpdatingAccount] = useState(false)

  // Doctor settings states
  const [specialty, setSpecialty] = useState('General Practice')
  const [consultationMinutes, setConsultationMinutes] = useState('15')
  const [isUpdatingDoctor, setIsUpdatingDoctor] = useState(false)
  const { addToast } = useUIStore()

  useEffect(() => {
    setFullName(user.full_name)
  }, [user])

  useEffect(() => {
    if (user.doctor_profile_id) {
      const loadDoctorProfile = async () => {
        try {
          const res = await api.get(`/doctors/${user.doctor_profile_id}/`)
          const profile = res.data as DoctorDto
          setSpecialty(profile.specialty || 'General Practice')
          setConsultationMinutes(String(profile.consultation_minutes || 15))
        } catch {
          addToast('Could not retrieve doctor profile details.', 'error')
        }
      }
      void loadDoctorProfile()
    }
  }, [user.doctor_profile_id, addToast])

  const handleUpdateAccount = async (e: FormEvent) => {
    e.preventDefault()
    setIsUpdatingAccount(true)
    try {
      await api.patch('/auth/me/', { full_name: fullName })
      addToast('Profile name updated.', 'success')
      if (reloadUser) {
        await reloadUser()
      }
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
      await api.patch(`/doctors/${user.doctor_profile_id}/`, {
        specialty,
        consultation_minutes: parseInt(consultationMinutes, 10) || 15,
      })
      addToast('Doctor details updated successfully.', 'success')
    } catch {
      addToast('Failed to save doctor details.', 'error')
    } finally {
      setIsUpdatingDoctor(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Account Details Card */}
        <Card className="p-5 space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Account Details</h3>
            <p className="text-sm text-slate-500">Your core account information.</p>
          </div>
          <form onSubmit={handleUpdateAccount} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" value={user.email} disabled />
            </div>

            <div className="space-y-1">
              <Label htmlFor="role">Account Role</Label>
              <Input id="role" type="text" value={user.role.replace('_', ' ')} className="capitalize" disabled />
            </div>

            <div className="space-y-1">
              <Label htmlFor="clinic">Associated Clinic</Label>
              <Input id="clinic" type="text" value={user.clinic_name ?? 'None'} disabled />
            </div>

            <div className="space-y-1">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <Button type="submit" variant="default" disabled={isUpdatingAccount}>
              {isUpdatingAccount ? 'Saving...' : 'Update Name'}
            </Button>
          </form>
        </Card>

        {/* Doctor Settings Card (Conditional) */}
        {user.doctor_profile_id && (
          <Card className="p-5 space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">Doctor Settings</h3>
              <p className="text-sm text-slate-500">Manage your consultation and specialty settings.</p>
            </div>
            <form onSubmit={handleUpdateDoctor} className="space-y-4">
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

              <div className="space-y-1">
                <Label htmlFor="consultationMinutes">Consultation duration (Mins)</Label>
                <Input
                  id="consultationMinutes"
                  type="number"
                  min="5"
                  max="120"
                  value={consultationMinutes}
                  onChange={(e) => setConsultationMinutes(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" variant="default" disabled={isUpdatingDoctor}>
                {isUpdatingDoctor ? 'Saving...' : 'Save Settings'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}
