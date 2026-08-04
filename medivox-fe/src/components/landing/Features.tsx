import { Bot, LineChart, Shield, Smartphone, FileText, Stethoscope } from 'lucide-react'
import { useInView } from './LandingHooks'

export function Features() {
  const { ref, inView } = useInView()

  const features = [
    {
      icon: <Bot className="h-6 w-6 text-emerald-400" />,
      title: 'AI Call Summaries',
      description: 'Automatically transcribe and summarize patient calls in 9 regional languages. Ready for doctor review instantly.'
    },
    {
      icon: <Smartphone className="h-6 w-6 text-emerald-400" />,
      title: 'Smart OPD Queue',
      description: 'Patients monitor their token status live via WhatsApp, reducing waiting room crowding by up to 40%.'
    },
    {
      icon: <Shield className="h-6 w-6 text-emerald-400" />,
      title: 'ABHA & DPDP Compliant',
      description: 'Built for the Indian healthcare ecosystem with deep encryption and strict role-based data isolation.'
    },
    {
      icon: <FileText className="h-6 w-6 text-emerald-400" />,
      title: 'Automated Notes',
      description: 'Symptom summaries feed directly into clinical notes, saving doctors hours of manual chart typing.'
    },
    {
      icon: <Stethoscope className="h-6 w-6 text-emerald-400" />,
      title: 'Follow-up Campaigns',
      description: 'Trigger automated post-visit care messages and chronic illness check-ins without receptionist intervention.'
    },
    {
      icon: <LineChart className="h-6 w-6 text-emerald-400" />,
      title: 'Clinic Analytics',
      description: 'Live dashboards for wait times, conversion rates, and staff performance aggregated across your entire hospital.'
    }
  ]

  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h2 className="font-serif-display text-4xl text-white sm:text-5xl">Everything a modern clinic needs</h2>
        <p className="mt-4 text-lg text-slate-400">Streamline your front desk and empower your clinical staff.</p>
      </div>

      <div 
        ref={ref}
        className={`grid gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/6 md:grid-cols-2 lg:grid-cols-3 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {features.map((feature, i) => (
          <div key={i} className="group bg-[#080d17] p-8 transition-colors hover:bg-[#0f1623]">
            <div className="mb-4 inline-flex rounded-xl bg-[#141d2e] p-3 ring-1 ring-white/5">
              {feature.icon}
            </div>
            <h3 className="mb-2 text-xl font-serif-display text-white">{feature.title}</h3>
            <p className="text-slate-400">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
