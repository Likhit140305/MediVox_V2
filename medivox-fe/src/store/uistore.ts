import { create } from 'zustand'

export type ConsoleTab = 'dashboard' | 'leads' | 'followups' | 'calllogs' | 'livequeue' | 'patients' | 'doctors' | 'calendar' | 'settings'
export type UserRole = 'clinic_admin' | 'doctor' | 'receptionist'

type UIState = {
  activeTab: ConsoleTab
  isSidebarOpen: boolean
  selectedPatientId: string | null
  selectedPatient: any | null
  selectedDoctor: string
  selectedLocation: string
  userRole: UserRole
}

type UIActions = {
  setActiveTab: (activeTab: ConsoleTab) => void
  toggleSidebar: () => void
  setSelectedPatientId: (selectedPatientId: string | null) => void
  setSelectedPatient: (selectedPatient: any | null) => void
  setSelectedDoctor: (selectedDoctor: string) => void
  setSelectedLocation: (selectedLocation: string) => void
  setUserRole: (userRole: UserRole) => void
  reset: () => void
}

const initialState: UIState = {
  activeTab: 'dashboard',
  isSidebarOpen: false,
  selectedPatientId: null,
  selectedPatient: null,
  selectedDoctor: 'Dr. Rao',
  selectedLocation: 'Sunrise Polyclinic',
  userRole: 'receptionist',
}

export const useUIStore = create<UIState & UIActions>((set) => ({
  ...initialState,
  setActiveTab: (activeTab) => set({ activeTab, isSidebarOpen: false }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSelectedPatientId: (selectedPatientId) => set({ selectedPatientId }),
  setSelectedPatient: (selectedPatient) => set({ selectedPatient }),
  setSelectedDoctor: (selectedDoctor) => set({ selectedDoctor }),
  setSelectedLocation: (selectedLocation) => set({ selectedLocation }),
  setUserRole: (userRole) => set({ userRole }),
  reset: () => set(initialState)
}))
