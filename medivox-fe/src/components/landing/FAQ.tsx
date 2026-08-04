import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useInView } from './LandingHooks'

export function Testimonials() {
  const { ref, inView } = useInView()
  
  const reviews = [
    { quote: "Medivox's AI receptionist handles 80% of our patient calls. The ABHA compliance and WhatsApp queue integration completely eliminated our front-desk bottleneck.", author: "Dr. Vikram S.", role: "Chief Medical Officer, Apex Health" },
    { quote: "The symptom summaries are incredibly accurate. Before the patient even walks in, I have a structured clinical note ready to go.", author: "Dr. Meera P.", role: "Senior Pediatrician" }
  ]

  return (
    <section id="testimonials" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div 
        ref={ref}
        className={`grid gap-8 md:grid-cols-2 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {reviews.map((review, i) => (
          <div key={i} className="rounded-2xl border border-white/8 bg-[#0f1623] p-8">
            <p className="font-serif-display text-2xl text-white">"{review.quote}"</p>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-emerald-400/20" />
              <div>
                <p className="text-sm font-semibold text-white">{review.author}</p>
                <p className="text-xs text-slate-400">{review.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function FAQ() {
  const { ref, inView } = useInView()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  
  const faqs = [
    { q: "Is Medivox compliant with Indian healthcare data laws?", a: "Yes. Medivox is fully compliant with the Digital Personal Data Protection (DPDP) Act and supports ABHA integrations out of the box." },
    { q: "Which regional languages are supported?", a: "The AI agent can converse natively in 9 languages: Indian English, Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali, and Gujarati." },
    { q: "How does the WhatsApp queue work?", a: "When a patient checks in, they receive a WhatsApp message with a link to their live token status. They are notified automatically when their turn approaches." }
  ]

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h2 className="font-serif-display text-4xl text-white">Frequently Asked Questions</h2>
      </div>
      
      <div 
        ref={ref}
        className={`space-y-4 transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {faqs.map((faq, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-white/8 bg-[#0f1623]">
            <button 
              className="flex w-full items-center justify-between p-6 text-left"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <span className="font-serif-display text-xl text-white">{faq.q}</span>
              <ChevronDown className={`h-5 w-5 transition-transform ${openIndex === i ? 'rotate-180 text-emerald-400' : 'text-slate-400'}`} />
            </button>
            <div className={`px-6 transition-all duration-300 ease-in-out ${openIndex === i ? 'max-h-40 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}>
              <p className="text-slate-400">{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
