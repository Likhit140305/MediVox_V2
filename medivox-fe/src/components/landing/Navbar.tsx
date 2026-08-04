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
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ]

  return (
    <div className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 font-jakarta">
      <nav
        className={`flex items-center justify-between rounded-2xl px-5 py-3.5 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm'
            : 'bg-transparent border border-transparent'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span
            className={`text-xl font-extrabold tracking-tight transition-colors ${scrolled ? 'text-[#030D39]' : 'text-[#030D39]'}`}
          >
            Medivox
          </span>
          <span className="hidden rounded-full bg-[#34E0FF]/15 px-2 py-0.5 text-xs font-semibold text-[#030D39] sm:inline-block">
            AI Receptionist
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="transition-colors hover:text-[#030D39]"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-xl border border-slate-300 bg-transparent px-4 py-2 text-sm font-semibold text-[#030D39] transition-all hover:bg-[#030D39] hover:text-white hover:-translate-y-0.5"
          >
            Log in
          </Link>
          <Link
            to="/get-started"
            className="rounded-xl bg-[#34E0FF] px-4 py-2 text-sm font-bold text-[#030D39] shadow-cyan-glow transition-all hover:shadow-cyan-glow-hover hover:scale-[1.02]"
          >
            Start Free Trial
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg md:hidden animate-drawer-in">
          <div className="grid gap-1 text-sm">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 font-medium text-slate-700 hover:bg-slate-50 hover:text-[#030D39]"
              >
                {link.label}
              </a>
            ))}
            <div className="my-2 h-px bg-slate-100" />
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              Log in
            </Link>
            <Link
              to="/get-started"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-[#34E0FF] px-3 py-2.5 text-center font-bold text-[#030D39]"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
