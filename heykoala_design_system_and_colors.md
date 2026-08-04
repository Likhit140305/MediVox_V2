# HeyKoala.ai Design System & Color Documentation

This document provides a comprehensive specification of the **HeyKoala.ai** design system, typography, interactive components, and exact color palettes extracted directly from the website's HTML, CSS stylesheets (`0p3~pf1oramzz.css` & `01ohamjczcebv.css`), and visual UI patterns.

---

## 1. Executive Summary & Aesthetic Identity

HeyKoala's design aesthetic is built on a **High-Contrast Tech-Hospitality** identity. It pairs the commanding, trustworthy authority of deep midnight navy (`#030D39`) with the vibrant, futuristic energy of electric neon cyan (`#34E0FF`). 

### Core Aesthetic Pillars
* **High-Contrast Dark Cards on Light Canvas:** The overall page background is crisp white (`#FFFFFF`) with soft slate-gray sections (`#F8FAFC`). Core interactive showcases (such as the live call widget and split feature comparisons) are enclosed in dark midnight-navy cards (`#030D39`) to draw immediate eye focus.
* **Neon Glow CTAs & Accents:** High-priority calls-to-action ("Start Free Trial") use an electric neon cyan (`#34E0FF`) with subtle cyan glow drop-shadows (`rgba(52, 224, 255, 0.4)` to `rgba(52, 224, 255, 0.6)` on hover).
* **Modern Geometric Typography:** The entire site uses **Plus Jakarta Sans**, featuring tight letter-spacing (`-0.03em`) and extra-bold (`800`) display headings.
* **Semantic Micro-Accents:** Specific cyan periods (`.`) at the end of major headlines reinforce the brand signature.

---

## 2. Complete Brand Color Palette

Below are the exact brand colors defined in HeyKoala's CSS custom properties (`--color-brand-...`), along with their hex codes, RGB values, and functional roles across the interface.

| Brand Color Token | Exact HEX | RGB Value | Usage & Visual Context |
| :--- | :--- | :--- | :--- |
| **`--color-brand-navy`** | **`#030D39`** | `rgb(3, 13, 57)` | **Primary Brand Identity.** Used for primary headings, dark feature cards, footer canvas, outline button hover fills, and logo dark version. |
| **`--color-brand-cyan`** | **`#34E0FF`** | `rgb(52, 224, 255)` | **Primary Neon Accent.** Used for primary glowing CTA buttons, "What HeyKoala does" headings, period accent marks (`.`), and active indicator dots. |
| **`--color-brand-teal`** | **`#06B6D4`** | `rgb(6, 182, 212)` | **Secondary Accent.** Used for live status dots (`Agentic AI for hospitality`), secondary badge highlights, and audio timestamps. |
| **`--color-brand-sky-cyan`** | **`#70DEFD`** | `rgb(112, 222, 253)` | **Soft Accent & Gradients.** Used for dark-mode overline labels (e.g., `Customer story` on navy background) and gradient endings. |
| **`--color-brand-dark-cyan`** | **`#0891B2`** | `rgb(8, 145, 178)` | **Interactive Borders.** Used for hover borders on secondary accent elements and focus rings. |
| **`--color-brand-blue`** | **`#3B82F6`** | `rgb(59, 130, 246)` | **Functional Accent.** Used for solution category icons (`Reservations AI`), badge dots, and subtle gradient stops. |
| **`--color-brand-green`** | **`#22C55E`** | `rgb(34, 197, 94)` | **Success & Channel Color.** Used for WhatsApp notification badges, success checkmarks, and confirmation cards. |
| **`--color-brand-warm`** | **`#F59E0B`** | `rgb(245, 158, 11)` | **Warm Warning / Ratings.** Used for star ratings and highlight callouts. |
| **`--color-brand-warm-soft`** | **`#FEF3C7`** | `rgb(254, 243, 199)` | **Soft Warm Background.** Used as the subtle background container for amber/warm badges. |

---

## 3. Neutral & Slate Typography Palette

HeyKoala utilizes Tailwind’s Slate palette for all neutral typography, backgrounds, borders, and dividers to ensure smooth, accessible readability.

```
       LIGHT PAGE CANVAS                                    DARK CARD CANVAS
  #FFFFFF          #F8FAFC                          #030D39              #0A1A5C
  (bg-white)      (bg-slate-50)                    (bg-brand-navy)     (hover: #0a1a5c)
```

### Neutral Backgrounds & Containers
* **Primary Page Canvas (`bg-white`):** `#FFFFFF` — Used for main navigation, hero backdrop, and card overlays.
* **Secondary Section Canvas (`bg-slate-50`):** `#F8FAFC` — Used for alternating content sections, calculators, and audio demo cards.
* **Dark Card Surface (`bg-brand-navy`):** `#030D39` — Used for the Live Call widget, comparison highlight card, and customer story section.

### Text & Typography Hierarchy
| Role | HEX Code | CSS / Tailwind Class | Description |
| :--- | :--- | :--- | :--- |
| **Primary Display & Headings** | `#030D39` | `text-brand-navy` | Bold, high-contrast dark navy used for `<h1>`, `<h2>`, and large stats. |
| **Primary Body Copy** | `#475569` | `text-slate-600` | Highly legible muted slate used for hero paragraphs and feature descriptions. |
| **Secondary Copy & Metadata** | `#64748B` | `text-slate-500` | Used for overlines, navigation links, and small captions. |
| **Muted & Disabled Text** | `#94A3B8` | `text-slate-400` | Used for placeholder lists ("What chatbots do"), small labels, and number labels (`01`, `02`). |
| **Dark Theme Header Text** | `#FFFFFF` | `text-white` | Crisp white text on dark cards and primary navy buttons. |
| **Dark Theme Body Copy** | `#F1F5F9` / `#E2E8F0` | `text-slate-100` / `text-slate-200` | Off-white text inside dark message bubbles and highlight lists. |

### Borders & Dividers
* **Card & Section Borders (`#E2E8F0` / `border-slate-200`):** Used around cards, headers, and customer logo tiles.
* **Subtle List Dividers (`#F1F5F9` / `border-slate-100`):** Used inside tables and comparison lists.
* **Dark Card Border (`rgba(255, 255, 255, 0.1)` / `border-white/10`):** Crisp 10% white border around navy widgets and chat lists.

---

## 4. Typography System

The website relies on **Plus Jakarta Sans** (loaded from Google Fonts) across all typographic levels.

```
  Display Hero (ExtraBold 800)       Section Headings (ExtraBold 800)    Body Copy (Regular 400)
  +--------------------------+       +------------------------------+    +----------------------+
  | The front desk that      |       | Chatbots answer.             |    | HeyKoala answers     |
  | never sleeps.            |       | Agents act.                  |    | every call, checks...|
  +--------------------------+       +------------------------------+    +----------------------+
  46.4px - 60px (-0.03em tracking)   36px - 48px (-0.02em tracking)      15px - 18px (1.625 lh)
```

### Typographic Scale
* **Hero Display Headline (`<h1>`):** 
  * Font Size: `text-[2.9rem]` (46.4px on mobile/tablet) scaling up to `sm:text-6xl` (60px on desktop).
  * Font Weight: `font-extrabold` (800).
  * Line Height: `leading-[1.02]` (102%).
  * Letter Spacing: `tracking-[-0.03em]`.
  * Color: `text-brand-navy` (`#030D39`) with period mark `.` in `text-brand-teal` / `text-brand-cyan`.
* **Section Headlines (`<h2>`):**
  * Font Size: `text-4xl` (36px) scaling to `sm:text-5xl` (48px).
  * Font Weight: `font-extrabold` (800).
  * Letter Spacing: `tracking-[-0.02em]`.
* **Section Overline Labels:**
  * Font Size: `text-[13px]`.
  * Font Weight: `font-semibold` (600).
  * Text Transform: `uppercase`.
  * Letter Spacing: `tracking-[0.16em]` (wide letter spacing).
  * Color: `text-slate-500` (`#64748B`) on light backgrounds, `text-brand-sky-cyan` (`#70DEFD`) on dark backgrounds.
* **Primary Stats (`95%`, `~$126K`, `80%`, `10 min`):**
  * Font Size: `text-3xl` (30px) to `text-4xl` (36px).
  * Font Weight: `font-extrabold` (800).
  * Color: `text-brand-navy` (`#030D39`).

---

## 5. UI Component & Screenshot Analysis

### A. Screenshot 1: Hero Section & Live Call Interactive Widget
```
+-------------------------------------------------------------------------+
| [ LIVE CALL · SUITE BOOKING ]                                           |  <- bg-brand-navy (#030D39)
|  (o) Picked up in 0.4s · 00:41                            [ |||| ]      |     border-white/10
|                                                                         |     shadow: 0 24px 60px -24px
|   [ Hi, I would like to book a deluxe room... ]                         |  <- User: bg-white/[0.06], text-slate-200
|                                                                         |
|                [ A deluxe pool-facing room is available at ₹14,500... ] |  <- Bot: bg-brand-cyan/[0.08]
|                                                                         |          border-brand-cyan/20
|-------------------------------------------------------------------------|
|  PICKUP: 0.4s            PMS: eZee, live         PAYMENT: Razorpay      |  <- Divider: border-white/10
+-------------------------------------------------------------------------+
            \                                                          /
             +--------------------------------------------------------+
             | (V) WhatsApp                                       now |  <- Overlapping Card:
             | Payment received. Deluxe room, 12th to 14th...         |     bg-white, shadow-xl
             +--------------------------------------------------------+     green icon (#22C55E)
```

1. **Hero Headline Accent:**
   * Text string: `"The front desk that never sleeps"` in `#030D39`, followed by `<span class="text-brand-teal">.</span>` (`#06B6D4` / `#34E0FF`).
2. **Main Live Call Card Container:**
   * Background: `bg-brand-navy` (`#030D39`).
   * Border: `border border-white/10` (`rgba(255, 255, 255, 0.1)`).
   * Box Shadow: `shadow-[0_24px_60px_-24px_rgba(3,13,57,0.55)]`.
   * Corner Radius: `rounded-2xl` (16px).
3. **Audio Waveform Bars (Top Right):**
   * 4 vertical bars in electric cyan at 70% opacity: `bg-brand-cyan/70` (`rgba(52, 224, 255, 0.7)`).
4. **Chat Message Bubbles:**
   * **User Bubble (Left aligned):** `bg-white/[0.06]` (`rgba(255, 255, 255, 0.06)`), `text-slate-200` (`#E2E8F0`), rounded corners with square top-left (`rounded-2xl rounded-tl-sm`).
   * **Koala Bot Bubble (Right aligned):** `bg-brand-cyan/[0.08]` (`rgba(52, 224, 255, 0.08)`), thin cyan border `border border-brand-cyan/20` (`rgba(52, 224, 255, 0.2)`), text `text-slate-100` (`#F1F5F9`), square top-right (`rounded-2xl rounded-tr-sm`).
5. **WhatsApp Floating Popup Card (Bottom Right):**
   * Background: `bg-white` (`#FFFFFF`).
   * Border: `border border-slate-200` (`#E2E8F0`).
   * Box Shadow: `shadow-[0_16px_40px_-20px_rgba(3,13,57,0.35)]`.
   * Badge Icon: Emerald green circle `bg-brand-green` (`#22C55E`) with white checkmark SVG.

---

### B. Screenshot 2: Stats Grid & Logo Showcase
* **Stats Section:**
  * 4 metrics (`95%`, `~$126K`, `80%`, `10 min`) in `text-brand-navy` (`#030D39`) extra-bold typography.
  * Muted sub-labels in `text-slate-500` (`#64748B`).
* **Customer Logo Tiles ("Trusted by hotels..."):**
  * Individual cards with crisp white fill (`bg-white`), thin border `border-slate-200` (`#E2E8F0`), and rounded corners `rounded-xl` (12px).
  * Height fixed to `76px` with inner padding `px-6`.

---

### C. Screenshot 3: Split Feature Card ("What chatbots do" vs "What HeyKoala does")
```
+-----------------------------------+-----------------------------------+
|  What chatbots do                 |  What HeyKoala does               |
|  (text-slate-400 / #94A3B8)       |  (text-brand-cyan / #34E0FF)      |
|-----------------------------------|-----------------------------------|
|  Quote a check-in time            |  Picks up in under a second...    |
|  (border-slate-100 / #F1F5F9)     |  (border-white/10)                |
|-----------------------------------|-----------------------------------|
|  Answer a cancellation policy     |  Checks live PMS availability...  |
|-----------------------------------|-----------------------------------|
|  Forward calls to voicemail       |  Sends a Razorpay link mid-call   |
+-----------------------------------+-----------------------------------+
|  Background: #FFFFFF (bg-white)   |  Background: #030D39 (brand-navy) |
+-----------------------------------+-----------------------------------+
```
* **Card Container:** Outer rounded border `rounded-2xl border border-slate-200` with 2 columns (`md:grid-cols-2`).
* **Left Column (Chatbots):**
  * Background: Transparent / light (`bg-white`).
  * Header & Text: Muted slate `text-slate-400` (`#94A3B8`).
  * Dividers: Subtle light gray lines `divide-slate-100` (`#F1F5F9`).
* **Right Column (HeyKoala AI):**
  * Background: Dark midnight navy `bg-brand-navy` (`#030D39`).
  * Header Text: High-visibility cyan `text-brand-cyan` (`#34E0FF`).
  * Body Items: Crisp off-white `text-slate-100` (`#F1F5F9`).
  * Dividers: White with 10% opacity `divide-white/10` (`rgba(255, 255, 255, 0.1)`).

---

### D. Screenshot 4: 4-Column Reservation AI Feature Grid
* **Grid Layout:** 4 columns separated by horizontal gap `gap-x-8`.
* **Top Accent Line:** Each step header features a dark navy top border line: `border-t border-brand-navy pt-5` (`#030D39`).
* **Step Numbers (`01` - `04`):** Muted small text `text-[13px] font-semibold text-slate-400` (`#94A3B8`).
* **Step Title:** Bold navy heading `text-lg font-bold text-brand-navy` (`#030D39`).
* **Description:** Muted slate body `text-[15px] leading-relaxed text-slate-600` (`#475569`).

---

## 6. Button & Interactive Design Tokens

HeyKoala uses three distinct button hierarchies with tailored hover and glow states:

### 1. Primary Neon Cyan CTA Button ("Start Free Trial")
* **Background:** `bg-brand-cyan` (`#34E0FF`).
* **Text:** `text-brand-navy font-bold` (`#030D39`).
* **Corner Radius:** `rounded-xl` (12px) in header, `rounded-lg` (8px) in content sections.
* **Box Shadow (Normal):** `shadow-[0_4px_30px_rgba(52,224,255,0.4)]` — Soft electric glow around button.
* **Hover State:**
  * Box Shadow increases intensity: `hover:shadow-[0_8px_40px_rgba(52,224,255,0.6)]`.
  * Subtle upward scale: `hover:scale-[1.02]`.

### 2. Primary Solid Dark CTA Button ("Start free trial ->" / "Calculate your missed revenue")
* **Background:** `bg-brand-navy` (`#030D39`).
* **Text:** `text-white font-semibold` (`#FFFFFF`).
* **Hover State:**
  * Background lightens slightly: `hover:bg-[#0a1a5c]` (`rgb(10, 26, 92)`).

### 3. Secondary Outline Button ("Book Demo" / "Book a 30-min demo")
* **Background:** `bg-transparent`.
* **Border:** `border border-slate-300` (`#CBD5E1`).
* **Text:** `text-brand-navy font-semibold` (`#030D39`).
* **Hover State:**
  * Background fills: `hover:bg-brand-navy` (`#030D39`).
  * Text color inverts: `hover:text-white` (`#FFFFFF`).
  * Border color matches fill: `hover:border-brand-navy`.
  * Micro-translation: `hover:-translate-y-0.5` (-2px lift).

---

## 7. Ready-to-Use CSS Variables & Tailwind Configuration

You can replicate the exact HeyKoala design system in any project using either vanilla CSS variables or a Tailwind CSS configuration.

### A. Vanilla CSS Variables (`:root`)
```css
:root {
  /* Core Brand Colors */
  --color-brand-navy: #030D39;
  --color-brand-cyan: #34E0FF;
  --color-brand-teal: #06B6D4;
  --color-brand-sky-cyan: #70DEFD;
  --color-brand-dark-cyan: #0891B2;
  --color-brand-blue: #3B82F6;
  --color-brand-green: #22C55E;
  --color-brand-warm: #F59E0B;
  --color-brand-warm-soft: #FEF3C7;

  /* Typography */
  --font-plus-jakarta: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* Card Shadows */
  --shadow-navy-card: 0 24px 60px -24px rgba(3, 13, 57, 0.55);
  --shadow-popup-card: 0 16px 40px -20px rgba(3, 13, 57, 0.35);
  --shadow-cyan-glow: 0 4px 30px rgba(52, 224, 255, 0.4);
  --shadow-cyan-glow-hover: 0 8px 40px rgba(52, 224, 255, 0.6);
}
```

### B. Tailwind CSS Config (`tailwind.config.js`)
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#030d39',
          cyan: '#34e0ff',
          teal: '#06b6d4',
          'sky-cyan': '#70defd',
          'dark-cyan': '#0891b2',
          blue: '#3b82f6',
          green: '#22c55e',
          warm: '#f59e0b',
          'warm-soft': '#fef3c7',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'navy-card': '0 24px 60px -24px rgba(3, 13, 57, 0.55)',
        'popup-card': '0 16px 40px -20px rgba(3, 13, 57, 0.35)',
        'cyan-glow': '0 4px 30px rgba(52, 224, 255, 0.4)',
        'cyan-glow-hover': '0 8px 40px rgba(52, 224, 255, 0.6)',
      },
    },
  },
  plugins: [],
};
```
