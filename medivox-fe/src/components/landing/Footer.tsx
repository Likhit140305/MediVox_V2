import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function CTASection() {
  return (
    <section className="relative overflow-hidden border-t border-white/5 bg-[#0f1623] py-24">
      <div className="absolute left-1/2 top-1/2 -z-10 h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/5 blur-[120px]" />
      
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-serif-display text-4xl text-white sm:text-5xl lg:text-6xl">
          Ready to modernize your clinic?
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          Join leading Indian healthcare providers using Medivox to automate their front desk and empower their doctors.
        </p>
        
        <div className="mt-10 flex justify-center">
          <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-8 py-4 text-lg font-semibold text-emerald-950 transition-all hover:bg-emerald-300 hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]">
            Create Free Clinic Account <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080d17] py-12 text-center text-sm text-slate-500">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 font-serif-display text-2xl text-white">Medivox</div>
        <p>© {new Date().getFullYear()} Medivox Healthcare AI. All rights reserved.</p>
        <div className="mt-4 flex justify-center gap-6">
          <a href="#" className="hover:text-slate-300">Privacy Policy (DPDP Compliant)</a>
          <a href="#" className="hover:text-slate-300">Terms of Service</a>
          <a href="#" className="hover:text-slate-300">Contact Sales</a>
        </div>
      </div>
    </footer>
  )
}
