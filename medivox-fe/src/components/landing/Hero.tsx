import { Link } from 'react-router-dom'
import { ArrowRight, Users, Clock, Activity } from 'lucide-react'
import { useInView } from './LandingHooks'

export function Hero() {
  const { ref, inView } = useInView()

  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 lg:px-8">
      {/* Background Glow Meshes */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
      
      <div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div ref={ref} className={`transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            Live in 9 Indian Languages
          </div>
          
          <h1 className="font-serif-display text-5xl leading-tight text-white sm:text-6xl lg:text-7xl">
            Streamline clinical workflows with an <span className="italic text-emerald-400">AI receptionist</span>
          </h1>
          
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            Medivox automates your OPD queue, generates accurate clinical summaries from patient calls, and handles follow-ups—all entirely compliant with ABHA and DPDP standards.
          </p>
          
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/get-started" className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 text-base font-semibold text-emerald-950 transition-all hover:bg-emerald-300 hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]">
              Start Free Trial <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/4 px-6 py-3.5 text-base font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/8">
              See how it works
            </a>
          </div>
        </div>

        <div className="relative">
          {/* Dashboard Console Mockup */}
          <div className="relative z-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0f1623] shadow-2xl">
            {/* macOS Chrome */}
            <div className="flex items-center border-b border-white/5 bg-[#080d17] px-4 py-3">
              <div className="flex gap-2">
                <div className="h-3 w-3 rounded-full bg-rose-500" />
                <div className="h-3 w-3 rounded-full bg-amber-500" />
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
              </div>
            </div>
            
            <div className="p-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/5 bg-[#141d2e] p-4">
                  <div className="flex items-center justify-between text-slate-400">
                    <Users className="h-4 w-4" />
                    <span className="text-xs text-emerald-400">+12%</span>
                  </div>
                  <p className="mt-3 font-serif-display text-2xl text-white">142</p>
                  <p className="text-xs text-slate-500">OPD Patients</p>
                </div>
                <div className="rounded-xl border border-white/5 bg-[#141d2e] p-4">
                  <div className="flex items-center justify-between text-slate-400">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs text-emerald-400">-4m</span>
                  </div>
                  <p className="mt-3 font-serif-display text-2xl text-white">12m</p>
                  <p className="text-xs text-slate-500">Avg Wait Time</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/5 bg-[#141d2e] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-200">Live Token Queue</p>
                  <Activity className="h-4 w-4 text-emerald-400" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-lg bg-[#080d17] px-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-400/20 text-xs font-bold text-emerald-400">1</div>
                      <span className="text-sm text-slate-200">Priya N.</span>
                    </div>
                    <span className="text-xs font-medium text-emerald-400">Serving</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-[#080d17] px-3 py-2 opacity-75">
                    <div className="flex items-center gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-xs font-bold text-slate-400">2</div>
                      <span className="text-sm text-slate-200">Suresh P.</span>
                    </div>
                    <span className="text-xs font-medium text-slate-500">Waiting (2m)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Mockup Underglow */}
          <div className="absolute -bottom-6 left-[12.5%] -z-10 h-6 w-3/4 rounded-full bg-emerald-400/15 blur-3xl" />
        </div>
      </div>
    </section>
  )
}
