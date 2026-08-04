import { useInView } from './LandingHooks'

export function StatsBar() {
  const { ref, inView } = useInView()

  const stats = [
    { value: '1.2M+', label: 'Patients Managed' },
    { value: '45k+', label: 'AI Summaries' },
    { value: '9', label: 'Indian Languages' },
    { value: '0', label: 'Data Breaches' },
  ]

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 border-y border-white/5">
      <div 
        ref={ref} 
        className={`grid grid-cols-2 gap-8 lg:grid-cols-4 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="font-serif-display text-4xl lg:text-5xl text-white">{stat.value}</p>
            <p className="mt-2 text-sm text-slate-400 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
