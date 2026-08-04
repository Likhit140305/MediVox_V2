import { Zap, Check } from 'lucide-react'
import { useInView } from './LandingHooks'

export function Pricing() {
  const { ref, inView } = useInView()

  const plans = [
    {
      name: "Starter",
      price: "₹2,999",
      period: "/month",
      description: "Perfect for independent clinics",
      features: ["Up to 500 patients/month", "Basic AI call triaging", "Live token queue", "Email support"],
      highlight: false
    },
    {
      name: "Growth",
      price: "₹7,999",
      period: "/month",
      description: "For busy multi-doctor practices",
      features: ["Up to 3000 patients/month", "Advanced AI clinical summaries", "Automated WhatsApp follow-ups", "Priority 24/7 support", "Custom AI agent voice"],
      highlight: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "For large hospital networks",
      features: ["Unlimited patients", "Dedicated account manager", "On-premise deployment options", "Custom EHR integrations", "SLA guarantees"],
      highlight: false
    }
  ]

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h2 className="font-serif-display text-4xl text-white sm:text-5xl">Transparent pricing</h2>
        <p className="mt-4 text-lg text-slate-400">Scale your clinical operations without breaking the bank.</p>
      </div>

      <div 
        ref={ref}
        className={`grid gap-8 lg:grid-cols-3 lg:items-center transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={`relative rounded-3xl border p-8 transition-all ${
              plan.highlight 
                ? 'border-emerald-400/50 bg-emerald-400/6 shadow-[0_0_60px_rgba(52,211,153,0.12)] lg:-translate-y-4 lg:scale-105' 
                : 'border-white/10 bg-[#0f1623]'
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full border border-emerald-400/30 bg-[#080d17] px-3 py-1 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <Zap className="h-3 w-3 fill-emerald-400" /> Most Popular
                </p>
              </div>
            )}
            
            <h3 className="font-serif-display text-2xl text-white">{plan.name}</h3>
            <p className="mt-2 text-sm text-slate-400">{plan.description}</p>
            
            <div className="my-6">
              <span className="font-serif-display text-5xl text-white">{plan.price}</span>
              <span className="text-slate-400">{plan.period}</span>
            </div>
            
            <a 
              href="/signup" 
              className={`mb-8 flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                plan.highlight 
                  ? 'bg-emerald-400 text-emerald-950 hover:bg-emerald-300' 
                  : 'border border-white/12 bg-white/4 text-white hover:bg-white/8'
              }`}
            >
              Get Started
            </a>
            
            <ul className="space-y-4">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="text-sm text-slate-300">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
