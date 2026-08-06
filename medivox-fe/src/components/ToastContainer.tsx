import { useEffect } from 'react'
import { useUIStore } from '../store/uistore'
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react'

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore()

  useEffect(() => {
    if (toasts.length === 0) return

    const timer = setTimeout(() => {
      removeToast(toasts[0].id)
    }, 5000)

    return () => clearTimeout(timer)
  }, [toasts, removeToast])

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
          info: <Info className="h-5 w-5 text-blue-500" />,
          warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
          error: <AlertCircle className="h-5 w-5 text-rose-500" />,
        }
        
        const bgs = {
          success: 'bg-emerald-50 border-emerald-100',
          info: 'bg-white border-slate-200',
          warning: 'bg-amber-50 border-amber-100',
          error: 'bg-rose-50 border-rose-100',
        }

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 w-80 rounded-xl border p-4 shadow-xl animate-in slide-in-from-right-8 fade-in duration-300 ${bgs[toast.type || 'info']}`}
          >
            <div className="shrink-0 mt-0.5">
              {icons[toast.type || 'info']}
            </div>
            <div className="flex-1 text-sm font-medium text-slate-800 leading-relaxed">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
