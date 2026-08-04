import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Login', href: '/login' },
  ]

  return (
    <div className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <nav className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition-all ${scrolled ? 'border-white/8 bg-[#080d17]/95 backdrop-blur-md' : 'border-transparent bg-transparent'}`}>
        <div className="font-serif-display text-2xl text-white">Medivox</div>
        <div className="hidden items-center gap-6 text-sm text-slate-200 md:flex">
          {navLinks.map((link) => (
            link.href.startsWith('/') ? (
              <Link key={link.label} to={link.href} className="transition hover:text-emerald-300">
                {link.label}
              </Link>
            ) : (
              <a key={link.label} href={link.href} className="transition hover:text-emerald-300">
                {link.label}
              </a>
            )
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link to="/get-started" className="hidden rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 md:inline-flex hover:bg-emerald-300 transition-all">
            Get Started
          </Link>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/4 md:hidden text-white" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle navigation menu">
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mt-2 rounded-2xl border border-white/10 bg-[#0f1623] p-4 md:hidden animate-drawer-in text-white">
          <div className="grid gap-2 text-sm">
            {navLinks.map((link) => (
              link.href.startsWith('/') ? (
                <Link key={link.label} to={link.href} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-slate-200 hover:bg-white/5">
                  {link.label}
                </Link>
              ) : (
                <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-slate-200 hover:bg-white/5">
                  {link.label}
                </a>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
