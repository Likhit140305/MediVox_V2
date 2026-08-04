import { Navbar } from './Navbar'
import { Hero } from './Hero'
import { StatsBar } from './StatsBar'
import { Features } from './Features'
import { HowItWorks } from './HowItWorks'
import { Testimonials, FAQ } from './FAQ'
import { Pricing } from './Pricing'
import { CTASection, Footer } from './Footer'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080d17] text-[#f0f2f5] font-sans overflow-x-hidden selection:bg-emerald-400/30">
      <Navbar />
      <Hero />
      <StatsBar />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTASection />
      <Footer />
    </div>
  )
}
