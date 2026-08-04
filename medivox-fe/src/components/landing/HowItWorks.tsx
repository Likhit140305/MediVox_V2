import { useInView } from './LandingHooks'

export function HowItWorks() {
  const { ref, inView } = useInView()

  const steps = [
    {
      title: "Patient Calls",
      description: "Our AI receptionist answers in the patient's native language, books the appointment, and triages symptoms."
    },
    {
      title: "Smart Queue",
      description: "Patients check in and track their live queue status via WhatsApp, reducing front-desk crowding."
    },
    {
      title: "Doctor Reviews",
      description: "The doctor reviews the AI-generated clinical summary directly in their workspace before the patient walks in."
    }
  ]

  return (
    <section id="how-it-works" className="relative overflow-hidden border-y border-white/5 bg-[#0a0f1a] py-24">
      <div className="absolute left-1/2 top-0 -z-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-blue-500/5 blur-[100px]" />
      
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="font-serif-display text-4xl text-white sm:text-5xl">How Medivox Works</h2>
          <p className="mt-4 text-lg text-slate-400">An effortless journey from the first call to the clinic visit.</p>
        </div>

        <div 
          ref={ref}
          className={`grid gap-12 lg:grid-cols-3 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          {steps.map((step, i) => (
            <div key={i} className="relative">
              {/* Timeline Connector Line */}
              {i < steps.length - 1 && (
                <div className="absolute left-[50%] top-8 hidden h-px w-full bg-gradient-to-r from-emerald-400/30 to-transparent lg:block" />
              )}
              
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/8 text-2xl font-serif-display text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.1)]">
                  {i + 1}
                </div>
                <h3 className="mb-3 font-serif-display text-2xl text-white">{step.title}</h3>
                <p className="text-slate-400">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
