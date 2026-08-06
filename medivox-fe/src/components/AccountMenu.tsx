import { useState, useRef, useEffect } from 'react'
import { LogOut, User as UserIcon } from 'lucide-react'
import { api } from '../lib/api'
import { useUIStore } from '../store/uistore'
import { useNavigate } from 'react-router-dom'

interface AccountMenuProps {
  userName: string
  userEmail: string
  userRole?: string
  align?: 'left' | 'right' | 'top'
  hasMultiRole?: boolean
  currentView?: string
  onSwitchView?: (view: string) => void
  textClassName?: string
}

export default function AccountMenu({ userName, userEmail, userRole, align = 'right', hasMultiRole, currentView, onSwitchView, textClassName }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setShowConfirm(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout/')
    } catch {
      // Ignore logout failures and still clear the browser session.
    }
    useUIStore.getState().reset()
    window.location.assign('/login')
  }

  const getDropdownClasses = () => {
    const base = "absolute z-50 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
    switch (align) {
      case 'top':
        return `${base} bottom-full left-0 mb-1`
      case 'left':
        return `${base} top-full left-0 mt-2`
      case 'right':
      default:
        return `${base} top-full right-0 mt-2`
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center gap-3 px-4 py-3 text-sm transition hover:bg-slate-50"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
          {userName.slice(0, 1).toUpperCase()}
        </div>
        <div className={`min-w-0 flex-1 text-left ${textClassName || ''}`}>
          <p className="truncate text-sm font-semibold text-slate-900">{userName}</p>
          <p className="truncate text-xs text-slate-500">{userRole ? userRole.replace('_', ' ') : 'Account'}</p>
        </div>
      </button>

      {isOpen && (
        <div className={getDropdownClasses()}>
          {!showConfirm ? (
            <>
              <div className="px-3 py-2">
                <p className="truncate font-semibold text-slate-900">{userName}</p>
                <p className="truncate text-sm text-slate-500">{userEmail}</p>
              </div>
              <div className="my-1 h-px bg-slate-100" />
              <button
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => {}}
              >
                <UserIcon className="h-4 w-4 text-slate-400" /> Profile settings
              </button>
              {hasMultiRole && onSwitchView && (
                <button
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                  onClick={() => {
                    setIsOpen(false)
                    onSwitchView(currentView === 'clinic_admin' ? 'doctor' : 'clinic_admin')
                    navigate('/app/dashboard')
                  }}
                >
                  Switch to {currentView === 'clinic_admin' ? 'Doctor Workspace' : 'Admin Console'}
                </button>
              )}
              <div className="my-1 h-px bg-slate-100" />
              <button
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                onClick={() => setShowConfirm(true)}
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </>
          ) : (
            <div className="p-3">
              <p className="text-sm font-semibold text-slate-900">Are you sure?</p>
              <p className="mt-1 text-xs text-slate-500">Unsaved work may be lost.</p>
              <div className="mt-3 flex gap-2">
                <button
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={() => setShowConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  onClick={() => void handleLogout()}
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
