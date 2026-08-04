# Medivox Landing Page — Design System Guide (v2, HeyKoala-derived)

**Supersedes the original dark navy (`#080d17`) / emerald (`#34d399`) spec entirely.**
This is now the single source of truth for the landing page. If any other document
or code still reflects the old emerald/dark-canvas system, it's stale — update it to
match this file, don't treat it as an alternate valid version.

**What changed, and why it matters beyond a palette swap:** the old system was a
*permanently dark* page — navy background everywhere, glassmorphism throughout. This
system flips that: the page is **primarily light** (white / slate-50 canvas), with
**dark navy used only as an accent surface** for specific high-focus components (the
hero's live-call widget, feature-highlight cards, footer). That's a genuine identity
shift, not a recolor — "High-Contrast Tech-Hospitality," dark cards floating on a
light canvas, rather than "premium dark SaaS" throughout. Typography drops the
editorial-serif pairing (Instrument Serif + DM Sans) in favor of a single geometric
sans, Plus Jakarta Sans, at extra-bold weight for headings — a more "modern tech
product" feel than the previous "premium editorial" feel. Know that this changes the
page's whole personality, not just its colors, going in.

---

## 01. Page Structure (unchanged — this is Medivox's own architecture, not HeyKoala's)

```mermaid
graph TD
  App[App.tsx - Root Container] --> Navbar[Navbar - Fixed Floating Header]
  App --> Hero[Hero Section - Main Headline & Interactive Mockup]
  App --> StatsBar[Stats Bar - Key Metrics Row]
  App --> Features[Features - Capabilities Grid]
  App --> HowItWorks[How It Works - Step Timeline]
  App --> Testimonials[Testimonials - Clinic Reviews Grid]
  App --> Pricing[Pricing - 3-Tier Plan Options]
  App --> FAQ[FAQ - Accordion Common Questions]
  App --> CTASection[CTA Section - Main Conversion Banner]
  App --> Footer[Footer - Multi-column Links & Legal]
```

The section list stays the same. What each section looks like changes throughout
this doc.

---

## 02. Color Tokens

### Core Brand Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-brand-navy` | `#030D39` | Primary identity — headings, dark accent-card surfaces, footer canvas, outline-button hover fill |
| `--color-brand-cyan` | `#34E0FF` | **Primary neon accent** — main CTA buttons, headline period-accent, "most popular" pricing highlight |
| `--color-brand-teal` | `#06B6D4` | Secondary accent — status/live dots, secondary badges |
| `--color-brand-sky-cyan` | `#70DEFD` | Soft accent — overline labels on dark (navy) surfaces, gradient endpoints |
| `--color-brand-dark-cyan` | `#0891B2` | Interactive borders — hover borders, focus rings on secondary elements |
| `--color-brand-blue` | `#3B82F6` | Functional accent — feature/category icons, badge dots |
| `--color-brand-green` | `#22C55E` | Success/channel color — WhatsApp badges, confirmation states |
| `--color-brand-warm` | `#F59E0B` | Ratings/warm highlight |
| `--color-brand-warm-soft` | `#FEF3C7` | Soft background for warm badges |

### Neutral / Canvas Palette (Tailwind Slate)

- **Primary page canvas:** `#FFFFFF` (`bg-white`) — main nav, hero backdrop, card overlays.
- **Secondary section canvas:** `#F8FAFC` (`bg-slate-50`) — alternating content sections.
- **Dark accent-card surface:** `#030D39` (`bg-brand-navy`) — used **only** for the
  hero widget, the feature-comparison highlight card, and the footer. Not the page
  background.

### Text Hierarchy

| Role | Hex | Class |
| :--- | :--- | :--- |
| Headings / large stats | `#030D39` | `text-brand-navy` |
| Primary body copy | `#475569` | `text-slate-600` |
| Secondary copy / overlines | `#64748B` | `text-slate-500` |
| Muted / disabled / numbered labels | `#94A3B8` | `text-slate-400` |
| Text on navy surfaces (headings) | `#FFFFFF` | `text-white` |
| Text on navy surfaces (body) | `#F1F5F9` / `#E2E8F0` | `text-slate-100` / `text-slate-200` |

### Borders

- Card/section borders: `#E2E8F0` (`border-slate-200`).
- Subtle dividers (inside lists/tables): `#F1F5F9` (`border-slate-100`).
- Borders on navy surfaces: `rgba(255,255,255,0.1)` (`border-white/10`).

### Shadows

```css
--shadow-navy-card: 0 24px 60px -24px rgba(3, 13, 57, 0.55);
--shadow-popup-card: 0 16px 40px -20px rgba(3, 13, 57, 0.35);
--shadow-cyan-glow: 0 4px 30px rgba(52, 224, 255, 0.4);
--shadow-cyan-glow-hover: 0 8px 40px rgba(52, 224, 255, 0.6);
```

---

## 03. Typography

**Single font family, replacing the old serif/sans pairing:** Plus Jakarta Sans
(loaded via Google Fonts), used for both headings and body copy — no separate
display serif.

| Level | Size | Weight | Tracking | Color |
| :--- | :--- | :--- | :--- | :--- |
| Hero display (`h1`) | `2.9rem` → `sm:text-6xl` (46.4px → 60px) | 800 (extrabold) | `-0.03em` | `text-brand-navy`, period accent in `text-brand-cyan` |
| Section headline (`h2`) | `text-4xl` → `sm:text-5xl` (36px → 48px) | 800 | `-0.02em` | `text-brand-navy` |
| Overline label | `13px` | 600 (semibold), uppercase | `0.16em` | `text-slate-500` on light bg, `text-brand-sky-cyan` on navy bg |
| Primary stats | `text-3xl` → `text-4xl` (30–36px) | 800 | — | `text-brand-navy` |
| Body copy | `15–18px` | 400 | — | `text-slate-600` |

Line height: hero `leading-[1.02]`; body `leading-relaxed` (1.625).

**Signature micro-accent, keep this:** headline text ends with a period styled in
the primary accent — e.g. "The clinic that never misses a follow-up`<span class="text-brand-cyan">.</span>`" This was the HeyKoala signature and translates directly.

---

## 04. Section-by-Section Spec (Medivox content, HeyKoala visual system)

### 4.1 Navbar
- Transparent by default; on scroll >20px: `bg-white/95`, `backdrop-blur-md`,
  `border-slate-200` bottom border. (Same scroll-triggered behavior as before —
  just light values instead of dark.)

### 4.2 Hero
- Headline in `text-brand-navy`, extrabold, cyan period accent (§03).
- **Interactive mockup — restyle the existing live-agent-call widget to the navy
  card pattern:**
  - Container: `bg-brand-navy`, `border border-white/10`, `rounded-2xl`,
    `shadow-navy-card`.
  - "LIVE CALL · APPOINTMENT BOOKING" label + live status dot at top, using
    `--color-brand-teal` for the pulsing dot (matches the multilingual live-agent
    badge already in the product concept).
  - Chat bubbles: patient message `bg-white/[0.06]`, `text-slate-200`; AI agent
    reply `bg-brand-cyan/[0.08]` with `border-brand-cyan/20`, `text-slate-100`.
  - Footer strip inside the card (divider `border-white/10`): show pickup latency,
    queue/PMS-equivalent status, and payment channel — reuse Medivox's own metrics
    here (e.g. "PICKUP: 0.4s · QUEUE: Live · WHATSAPP: Confirmed") rather than
    hotel-specific labels.
  - Floating overlapping popup card (bottom-right): `bg-white`, `border-slate-200`,
    `shadow-popup-card`, green (`#22C55E`) check-badge icon — e.g. a WhatsApp queue
    confirmation, matching Medivox's actual notification flow.

### 4.3 Stats Bar
- Metrics in extrabold `text-brand-navy`, sub-labels in `text-slate-500`. Grid
  layout and scroll-triggered fade-up animation stay as already built — just swap
  the color values.

### 4.4 Features — restyle from glass-grid cells to the navy-topline stepped pattern
- Each feature item: top accent line `border-t border-brand-navy`, step number
  (`01`–`0N`) in `text-slate-400`, bold navy title, `text-slate-600` description.
- Where a side-by-side comparison is useful (e.g. "What a generic chatbot does" vs.
  "What Medivox's agent does" — directly reusable as the competitive-wedge section
  from the PRD): two-column card, `rounded-2xl border-slate-200` outer container;
  left column light/muted (`text-slate-400` headers, `divide-slate-100`), right
  column `bg-brand-navy` with `text-brand-cyan` header, `text-slate-100` body items,
  `divide-white/10`.

### 4.5 How It Works
- Keep the step-timeline structure; swap connector-line and number-badge colors
  from emerald to `border-brand-cyan/30` / `bg-brand-cyan/8`.

### 4.6 Testimonials / Trust Logos
- Logo tiles: `bg-white`, `border-slate-200`, `rounded-xl`, fixed height ~76px —
  matches the "Trusted by hospital networks" trust-bar pattern directly.

### 4.7 Pricing
- Three-tier cards on white/slate-50 canvas. "Most popular" (Growth) tier: instead
  of the old emerald-tinted glass treatment, give it the **navy surface + cyan
  accent** treatment — `bg-brand-navy`, `text-brand-cyan` badge/heading, matching
  the feature-comparison card's dark-surface pattern so the whole page's "this is
  the important one" visual language stays consistent.

### 4.8 FAQ Accordion
- `border-slate-200`, `bg-white` (not `#0f1623` dark card anymore). Chevron accent
  color: `brand-cyan`.

### 4.9 CTA Section / Footer
- Footer becomes the second big navy surface (alongside the hero widget) —
  `bg-brand-navy`, white heading text, `text-slate-100`/`text-slate-200` link text,
  `border-white/10` dividers between columns.

---

## 05. Buttons — three-tier hierarchy (replacing the old emerald CTA + glass secondary)

1. **Primary neon CTA** ("Start Free Trial"): `bg-brand-cyan`, `text-brand-navy
   font-bold`, `rounded-xl` (header) / `rounded-lg` (in-content). Shadow
   `shadow-cyan-glow` at rest, `shadow-cyan-glow-hover` + `scale-[1.02]` on hover.
2. **Primary solid dark** ("Start free trial →", calculator CTAs): `bg-brand-navy`,
   `text-white font-semibold`. Hover: background lightens to `#0a1a5c`.
3. **Secondary outline** ("Book a demo"): `bg-transparent`, `border-slate-300`,
   `text-brand-navy font-semibold`. Hover: fills `bg-brand-navy`, text inverts to
   white, border matches, `-translate-y-0.5` lift.

---

## 06. Implementation Tokens

```css
:root {
  --color-brand-navy: #030D39;
  --color-brand-cyan: #34E0FF;
  --color-brand-teal: #06B6D4;
  --color-brand-sky-cyan: #70DEFD;
  --color-brand-dark-cyan: #0891B2;
  --color-brand-blue: #3B82F6;
  --color-brand-green: #22C55E;
  --color-brand-warm: #F59E0B;
  --color-brand-warm-soft: #FEF3C7;

  --font-plus-jakarta: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  --shadow-navy-card: 0 24px 60px -24px rgba(3, 13, 57, 0.55);
  --shadow-popup-card: 0 16px 40px -20px rgba(3, 13, 57, 0.35);
  --shadow-cyan-glow: 0 4px 30px rgba(52, 224, 255, 0.4);
  --shadow-cyan-glow-hover: 0 8px 40px rgba(52, 224, 255, 0.6);
}
```

Tailwind `theme.extend` (colors/fontFamily/boxShadow) maps directly from the tokens
above — see the original HeyKoala extraction doc for the exact `tailwind.config.js`
block if the project's Tailwind version needs the classic config format rather than
the v4 `@theme` CSS-based approach already in use elsewhere in this codebase (in
which case, define these as `@theme` tokens in the landing page's own CSS entry
point instead, following the same pattern as `medivox-fe`'s console `theme.css`).

---

## 07. Practical follow-ups this decision creates (not optional cleanup)

- **Confirm Plus Jakarta Sans is actually loaded** (self-hosted or Google Fonts
  `<link>`/`@import`) in the landing page's HTML/CSS entry point — declaring the
  font-family token doesn't load the font itself.
- **Every existing landing page component that currently references `#080d17`,
  `#34d399`, `#0f1623`, or Instrument Serif needs to be touched** — this isn't a
  token-file swap, it's a pass through `Navbar`, `Hero`, `StatsBar`, `Features`,
  `HowItWorks`, `Testimonials`, `Pricing`, `FAQ`, `CTASection`, `Footer` individually.
- **The console's own theme (`MEDIVOX_FRONTEND_BIBLE.md`) already uses `#030d39` as
  its primary token and `#06b6d4` as its ring/accent color** — meaning the landing
  page and the console now genuinely share the navy brand color, which is good
  brand consistency, but double check the console's proposed Satoshi font and this
  page's Plus Jakarta Sans aren't meant to actually be the same decision made twice
  with two different answers. Worth confirming they're deliberately different
  (marketing page vs. product) rather than one being a stale draft.