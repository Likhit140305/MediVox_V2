# MEDIVOX FRONTEND BIBLE
## Version 2.0 (Enterprise Specification & Design System)

This document serves as the absolute, single-source-of-truth frontend bible for the **Medivox v2 Clinic Console**. It contains full design specifications, design tokens, reusable Tailwind patterns, TypeScript schemas, architecture definitions, and component codes for engineering teams.

---

## 01. Project Overview

### 1.1 Purpose
Medivox v2 is an enterprise-grade AI-powered Clinic Console and Customer Relationship Management (CRM) platform designed specifically for polyclinics, hospitals, and private practices. Its core value proposition is to automate manual clinic workflows (outbound patient follow-ups, appointment booking, no-show recovery, live token queues) using autonomous LLM voice agents, while providing clinic staffs with a clean, high-density, real-time control console.

### 1.2 Target Audience
*   **Front-Desk Executives / Receptionists**: Heavy users of the live token queue, lead converter, and manual appointment booking system. They need high-speed interfaces, keyboard shortcuts, and visible real-time notifications.
*   **Clinic Managers / Administrators**: Focused on revenue recovery metrics, channel conversion rates, doctor schedules, and configuration settings (AI prompts, clinic configurations).
*   **Doctors / Clinical Specialists**: Primarily interact with their day-to-day calendar, patient medical history timelines (Patient 360), and token queue states.

### 1.3 Core Frontend Tech Stack
*   **Framework**: React 18+ (Vite builder for fast compilation and HMR).
*   **Styling**: Tailwind CSS v3+ (utility-first styling, using native variables for customization).
*   **State Management**: Zustand (lightweight, decoupled from React component lifecycle, supports state persistent middleware).
*   **UI Primitives**: Radix UI (headless primitives for Dialog, Select, Dropdown, HoverCard, Tooltip to ensure keyboard accessibility and ARIA compliance).
*   **Icons**: Lucide React (clean stroke, customizable widths).
*   **HTTP Client**: Axios (configured with intercepts for token refresh, retry logic, and global error handling).
*   **Date Utilities**: date-fns (modular imports for calendar grids and token timelines).

---

## 02. Design Philosophy

Medivox v2's design system adheres to four core tenets:

1.  **Clarity Over Canvas**: Clinic desks are hectic. A clean layout with predictable patterns prevents operational fatigue. Colors are never used ornamentally; they serve to classify status or prompt action.
2.  **High Information Density**: Minimizing unnecessary white space. Staff need to see patient lists, histories, and queue states at a single glance without infinite scrolling. Tables have compact line heights, and margins are tightly controlled.
3.  **Default Light Slate System**: A clean, premium slate-gray foundation that feels clinical, clean, and professional. Accent colors (e.g. green for confirmed, amber for pending) pop instantly against a neutral `#f8fafc` background.
4.  **Instant Micro-Feedbacks**: Outbound dialing, queue progression, and tab shifts must feel instantaneous. Optimistic UI updates are used extensively, accompanied by transition micro-animations.

---

## 03. Layout

### 3.1 Global Frame Structure
The application uses a grid-based frame containing three main sections:
1.  **Global Shell Sidebar**: Fixed on the left for navigation.
2.  **Top Header**: Fixed at the top, managing clinic location selection, system alerts, and global doctor filters.
3.  **Active Content View**: Fluid viewport with secondary panels (like the Patient 360 Detail Drawer) sliding in from the right.

### 3.2 Layout Skeleton
```
+------------------------------------------------------------+
|  M  |  Sunrise Polyclinic               9 languages Dr.Rao|
|-----|------------------------------------------------------|
| (D) |                                                      |
| (L) |   Dashboard View Area                                |
| (F) |                                                      |
| (C) |   [ Metric Cards Grid: 4 cols ]                      |
| (N) |                                                      |
| (Q) |   +------------------------+  +-------------------+  |
|     |   | Funnel Chart           |  | Conversion List   |  |
| (P) |   |                        |  |                   |  |
| (Dr)|   +------------------------+  +-------------------+  |
| (Cal|                                                      |
| (S) |                                                      |
+------------------------------------------------------------+
```

### 3.3 React Layout Component Implementation
```tsx
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PatientDrawer from './components/PatientDrawer';
import { useUIStore } from './store/uiStore';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSidebarOpen, selectedPatientId } = useUIStore();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar className="hidden md:flex flex-shrink-0 w-60 z-30" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden h-screen">
        <Header className="h-16 flex-shrink-0 border-b border-slate-200 bg-white" />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Slide-over Patient 360 Drawer */}
      {selectedPatientId && <PatientDrawer />}
    </div>
  );
};

export default AppLayout;
```

---

## 04. Typography

### 4.1 Font Stack
Medivox uses the system font stack to optimize load speeds and guarantee native rendering:
```css
font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### 4.2 Typographic Hierarchy Table

| Token | FontSize | LineHeight | Weight | Tailwind Class | Primary Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **H1** | 30px (`1.875rem`) | `2.25rem` | Bold (`700`) | `text-3xl font-bold tracking-tight text-slate-900` | Highlight numbers, large stats (e.g. Queue count). |
| **H2** | 24px (`1.5rem`) | `2rem` | Semibold (`600`) | `text-2xl font-semibold tracking-tight text-slate-900` | Main view headers (e.g. "Dashboard"). |
| **H3** | 18px (`1.125rem`) | `1.75rem` | Semibold (`600`) | `text-lg font-semibold text-slate-900` | Section headings, panel titles. |
| **Body Large** | 16px (`1rem`) | `1.5rem` | Medium (`500`) | `text-base font-medium text-slate-900` | Profile drawer values, active items. |
| **Body Standard**| 14px (`0.875rem`)| `1.25rem` | Regular (`400`) | `text-sm font-normal text-slate-700` | Table cell contents, normal list text. |
| **Body Medium**  | 14px (`0.875rem`)| `1.25rem` | Medium (`500`) | `text-sm font-medium text-slate-900` | Sidebar navigation, column headers, form labels. |
| **Caption** | 12px (`0.75rem`) | `1rem` | Medium (`500`) | `text-xs font-medium text-slate-500` | Status badges, timestamps, table metadata. |
| **Micro** | 10px (`0.625rem`) | `0.875rem` | Semibold (`600`)| `text-[10px] font-semibold uppercase tracking-wider` | Section caps (e.g. "OVERVIEW" section header). |

---

## 05. Color System

The Medivox color system relies on high-contrast, functional slate grays paired with clean semantic accent ranges.

### 5.1 CSS Color Variables
```css
:root {
  /* Slate Grays Scale */
  --slate-50: #f8fafc;
  --slate-100: #f1f5f9;
  --slate-200: #e2e8f0;
  --slate-300: #cbd5e1;
  --slate-400: #94a3b8;
  --slate-500: #64748b;
  --slate-600: #475569;
  --slate-700: #334155;
  --slate-800: #1e293b;
  --slate-900: #0f172a;

  /* Semantic Accent Palette */
  /* Success - Active, Confirmed, Completed */
  --success-bg: #f0fdf4;
  --success-border: #bbf7d0;
  --success-text: #15803d;

  /* Informational - Contacted, Inbound Call, Rescheduled */
  --info-bg: #eff6ff;
  --info-border: #bfdbfe;
  --info-text: #1d4ed8;

  /* Warning - Pending, Qualified, Due, Outgoing Call */
  --warning-bg: #fffbeb;
  --warning-border: #fef3c7;
  --warning-text: #b45309;

  /* Danger - Lost, Missed, No-show */
  --danger-bg: #fef2f2;
  --danger-border: #fecaca;
  --danger-text: #b91c1c;

  /* System Prompt Settings Active State */
  --active-language-bg: #f0fdfa;
  --active-language-border: #99f6e4;
  --active-language-text: #0f766e;
}
```

### 5.2 Color Tokens Definition Table

| Token Variable | Hex Equivalent | Tailwind CSS Mapping | Use Case |
| :--- | :--- | :--- | :--- |
| **Main Background** | `#f8fafc` | `bg-slate-50` | Full page background. |
| **Surface Element** | `#ffffff` | `bg-white` | Cards, drawers, header content blocks. |
| **Primary Text** | `#0f172a` | `text-slate-900` | Main titles, table cells, bold metrics. |
| **Secondary Text** | `#64748b` | `text-slate-500` | Subtitles, labels, disabled headings. |
| **System Divider** | `#e2e8f0` | `border-slate-200` | Grid dividers, card edges. |
| **Accent Clickable** | `#0f172a` | `bg-slate-900` | Primary buttons, active selectors. |
| **Badge Success** | `#f0fdf4` / `#15803d` | `bg-green-50 text-green-700 border-green-200` | "Confirmed", "Seen", "Resolved" badges. |
| **Badge Info** | `#eff6ff` / `#1d4ed8` | `bg-blue-50 text-blue-700 border-blue-200` | "Contacted", "Inbound Call", "Rescheduled". |
| **Badge Warning** | `#fffbeb` / `#b45309` | `bg-amber-50 text-amber-700 border-amber-200` | "Due", "Qualified", "New". |
| **Badge Danger** | `#fef2f2` / `#b91c1c` | `bg-red-50 text-red-700 border-red-200` | "No-show", "Lost", "Missed". |

---

## 06. Spacing

Medivox standardizes layout spacing to maintain visual density. Spacings are built on the `4px` grid system.

### 6.1 Spacing Scale

| Value | Size (px) | Size (rem) | Tailwind Class | Primary Application |
| :--- | :--- | :--- | :--- | :--- |
| **0.5** | 2px | `0.125rem` | `p-0.5` / `gap-0.5` | Border dividers, badge padding, calendar grid borders. |
| **1** | 4px | `0.25rem` | `p-1` / `gap-1` | Horizontal items inside a badge (e.g. bullet and text). |
| **2** | 8px | `0.5rem` | `p-2` / `gap-2` | Drawer sections, mini metrics, small lists. |
| **3** | 12px | `0.75rem` | `p-3` / `gap-3` | Small headers, cell paddings on compact views. |
| **4** | 16px | `1rem` | `p-4` / `gap-4` | Card padding (mobile), spacing inside forms, table margins. |
| **6** | 24px | `1.5rem` | `p-6` / `gap-6` | Card padding (desktop), main dashboard widget gaps. |
| **8** | 32px | `2rem` | `p-8` / `gap-8` | Global screen borders, outer detail drawers. |

### 6.2 Grid Layout Rules
*   **Dashboard Widget Grid**: `gap-6` (24px) for cards, giving ample visual division without losing content space.
*   **Table Cell Padding**: `py-3 px-4` (12px top/bottom, 16px left/right).
*   **Metrics Inner Spacing**: `gap-2` (8px) between label text and large metric numbers.

---

## 07. Icons

### 7.1 Library Setup
Medivox v2 standardizes on **Lucide Icons** (`lucide-react`) for clean UI lines and consistency.

### 7.2 Styling Standards
*   **Sizing**:
    *   **In-line table buttons/Badges**: `w-3.5 h-3.5` (14px) - Compact size to align with small text.
    *   **Navigation Links / Card Actions**: `w-4 h-4` (16px) - General standard.
    *   **Dashboard Cards / Feature highlights**: `w-5 h-5` (20px) or `w-6 h-6` (24px) - Placed in background or circles.
*   **Stroke Width**: Set to `strokeWidth={2}` for consistent visual weights.
*   **Color Mapping**: Matches parent text colors (e.g., `text-slate-500` or semantic `text-green-600` inside success components).

### 7.3 Core Icon Mappings

```tsx
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  UserCheck,
  PhoneCall,
  Settings,
  HelpCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Inbox,
  Clock,
  ExternalLink,
  ChevronRight,
  X
} from 'lucide-react';

export const IconMap = {
  Dashboard: LayoutDashboard,
  Leads: Inbox,
  FollowUps: Clock,
  Calls: PhoneCall,
  Patients: Users,
  Doctors: UserCheck,
  Calendar: CalendarDays,
  Settings: Settings,
  Billing: DollarSign,
  Details: ChevronRight,
  Close: X,
  External: ExternalLink
};
```

---

## 08. Animations

To keep actions feeling immediate, Medivox limits transitions to essential visual shifts. Animations are configured using Framer Motion.

### 8.1 Motion Configurations
```typescript
export const transitions = {
  // Navigation sliding transitions
  slideInRight: {
    initial: { x: '100%' },
    animate: { x: 0 },
    exit: { x: '100%' },
    transition: { type: 'spring', damping: 25, stiffness: 200 }
  },
  // Fade in overlays
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.15 }
  },
  // Expansion transitions (e.g., collapsible sidebar)
  expand: {
    initial: { height: 0, opacity: 0 },
    animate: { height: 'auto', opacity: 1 },
    exit: { height: 0, opacity: 0 },
    transition: { duration: 0.2 }
  }
};
```

### 8.2 Micro-Interactions CSS
```css
/* Smooth transitions for hover buttons */
.btn-transition {
  transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* Pulsing loader for active AI call indicators */
@keyframes callPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.95); }
}

.animate-call-pulse {
  animation: callPulse 2s infinite ease-in-out;
}
```

---

## 09. Components & 10. Reusable Components

The foundation of the Medivox console relies on reusable atomic structures.

### 10.1 Button Component
```tsx
import React from 'react';
import { cn } from '../utils/cn'; // classname merger utility

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'secondary',
  size = 'md',
  isLoading,
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-lg btn-transition focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2",
        {
          'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-300': variant === 'primary',
          'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400': variant === 'secondary',
          'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300': variant === 'danger',
          'text-slate-500 hover:text-slate-900 hover:bg-slate-100': variant === 'ghost',
          'px-2.5 py-1.5 text-xs': size === 'sm',
          'px-4 py-2 text-sm': size === 'md',
          'px-5 py-2.5 text-base': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
      ) : null}
      {children}
    </button>
  );
};
```

### 10.2 Card Component
```tsx
import React from 'react';
import { cn } from '../utils/cn';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => {
  return (
    <div
      className={cn("bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden", className)}
      {...props}
    >
      {children}
    </div>
  );
};
```

### 10.3 Badge Component
```tsx
import React from 'react';
import { cn } from '../utils/cn';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'info' | 'warning' | 'danger' | 'muted' | 'purple';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'muted' }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
        {
          'bg-green-50 text-green-700 border-green-200': variant === 'success',
          'bg-blue-50 text-blue-700 border-blue-200': variant === 'info',
          'bg-amber-50 text-amber-700 border-amber-200': variant === 'warning',
          'bg-red-50 text-red-700 border-red-200': variant === 'danger',
          'bg-slate-50 text-slate-600 border-slate-200': variant === 'muted',
          'bg-violet-50 text-violet-700 border-violet-200': variant === 'purple',
        }
      )}
    >
      <span
        className={cn("w-1.5 h-1.5 rounded-full", {
          'bg-green-600': variant === 'success',
          'bg-blue-600': variant === 'info',
          'bg-amber-500': variant === 'warning',
          'bg-red-600': variant === 'danger',
          'bg-slate-400': variant === 'muted',
          'bg-violet-600': variant === 'purple',
        })}
      />
      {children}
    </span>
  );
};
```

---

## 11. Pages

Medivox v2 renders individual dashboard controls dynamically based on the current selection in state management, ensuring smooth navigation without full page re-renders.

### Main View Routing Module
```tsx
import React from 'react';
import { useUIStore } from './store/uiStore';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import FollowUps from './pages/FollowUps';
import CallLogs from './pages/CallLogs';
import LiveQueue from './pages/LiveQueue';
import Patients from './pages/Patients';
import CalendarView from './pages/CalendarView';
import Settings from './pages/Settings';

const PageRenderer: React.FC = () => {
  const { activeTab } = useUIStore();

  switch (activeTab) {
    case 'dashboard':
      return <Dashboard />;
    case 'leads':
      return <Leads />;
    case 'followups':
      return <FollowUps />;
    case 'calllogs':
      return <CallLogs />;
    case 'livequeue':
      return <LiveQueue />;
    case 'patients':
    case 'doctors': // Shared component view
      return <Patients />;
    case 'calendar':
      return <CalendarView />;
    case 'settings':
      return <Settings />;
    default:
      return <Dashboard />;
  }
};

export default PageRenderer;
```

---

## 12. Responsive Rules

To maintain high efficiency across all screen widths, Medivox uses specific responsive rules:

*   **Responsive Sidebars**: Sidebars slide completely off-canvas on devices smaller than `768px` (`md`).
*   **Compact Metrics Layout**: Flex groups display metric rows inside a grid layout:
    ```html
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">...</div>
    ```
    This reflows metric cards into standard grid sizes based on screen breakpoints.
*   **Adaptive Form Containers**: Column distributions align side-by-side on desktop views and switch back to single lines on mobile viewports.
*   **Table Controls**: Responsive tables wrap inside a container with `overflow-x-auto` to allow horizontal swipe navigation on mobile devices.

---

## 13. API Layer

API integration is encapsulated inside typed query/mutation hooks using Axios.

### 13.1 Axios Client Configuration
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.medivox.local/v2',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medivox_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### 13.2 Interface Definitions (`src/types/api.ts`)
```typescript
export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'O';
  language: string;
  abhaId: string;
  conditions: string[];
  lastVisit: string;
  nextAppointment: string;
  ltv: number;
  dues: number;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: 'Inbound Call' | 'WhatsApp' | 'Booking Page' | 'Practo Import';
  interest: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';
  value: number;
  callsCount: number;
}

export interface CallLog {
  id: string;
  direction: 'In' | 'Out';
  caller: string;
  reason: string;
  agent: string;
  language: string;
  duration: string;
  outcome: 'Appointment Booked' | 'Lead Created' | 'Rescheduled' | 'Callback' | 'Resolved';
}
```

---

## 14. Folder Structure

Medivox v2 implements a clean React/Vite layout style:
```
medivox-v2-frontend/
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── assets/
    │   └── branding/
    ├── components/         # Global reusable atom/molecule components
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   └── Badge.tsx
    │   ├── Sidebar.tsx
    │   └── Header.tsx
    ├── hooks/              # Global custom hooks
    │   └── useAxios.ts
    ├── pages/              # Route views
    │   ├── Dashboard.tsx
    │   ├── Patients.tsx
    │   ├── CalendarView.tsx
    │   └── Settings.tsx
    ├── services/           # Api integration hooks
    │   ├── api.ts
    │   └── patientService.ts
    ├── store/              # Zustand global stores
    │   ├── uiStore.ts
    │   └── queueStore.ts
    └── utils/              # Helper utilities
        └── cn.ts
```

---

## 15. State Management

Zustand is used to manage local UI configurations, filters, active profiles, and real-time live queues.

### 15.1 UI Config Store (`src/store/uiStore.ts`)
```typescript
import { create } from 'zustand';

interface UIState {
  activeTab: string;
  isSidebarOpen: boolean;
  selectedPatientId: string | null;
  selectedDoctor: string;
  selectedLocation: string;
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  setSelectedPatientId: (id: string | null) => void;
  setSelectedDoctor: (doctor: string) => void;
  setSelectedLocation: (location: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'dashboard',
  isSidebarOpen: true,
  selectedPatientId: null,
  selectedDoctor: 'Dr. Rao',
  selectedLocation: 'Sunrise Polyclinic',
  setActiveTab: (activeTab) => set({ activeTab }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSelectedPatientId: (selectedPatientId) => set({ selectedPatientId }),
  setSelectedDoctor: (selectedDoctor) => set({ selectedDoctor }),
  setSelectedLocation: (selectedLocation) => set({ selectedLocation }),
}));
```

---

## 16. Authentication

Medivox uses access token auth storage. Below is a blueprint of the Login View interface layout.

```tsx
import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Auth process & save local token
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Sign in to Medivox</h2>
          <p className="text-sm text-slate-500">Enter your credentials to access the console</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email Address</label>
            <input
              type="email"
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-slate-900 focus:border-slate-900 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-slate-900 focus:border-slate-900 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button variant="primary" className="w-full mt-2" type="submit">
            Sign In
          </Button>
        </form>
      </Card>
    </div>
  );
};
```

---

## 17. Sidebar

The Sidebar navigation features sectioned routing groups, metrics indicators, and branding layouts.

```tsx
import React from 'react';
import { useUIStore } from '../store/uiStore';
import { cn } from '../utils/cn';
import { IconMap } from '../utils/icons';

const navItems = [
  { group: 'Overview', items: [{ id: 'dashboard', label: 'Dashboard', icon: 'Dashboard' }] },
  { 
    group: 'Engagement', 
    items: [
      { id: 'leads', label: 'Leads', icon: 'Leads', badge: '24' },
      { id: 'followups', label: 'Follow-ups', icon: 'FollowUps', badge: '37' },
      { id: 'calllogs', label: 'Call Logs', icon: 'Calls' },
      { id: 'livequeue', label: 'Live Queue', icon: 'FollowUps' }
    ] 
  },
  { 
    group: 'Records', 
    items: [
      { id: 'patients', label: 'Patients', icon: 'Patients' },
      { id: 'doctors', label: 'Doctors & Booking', icon: 'Doctors' },
      { id: 'calendar', label: 'Calendar', icon: 'Calendar' }
    ] 
  },
  { group: 'Configure', items: [{ id: 'settings', label: 'Settings', icon: 'Settings' }] }
];

export const Sidebar: React.FC<{ className?: string }> = ({ className }) => {
  const { activeTab, setActiveTab } = useUIStore();

  return (
    <aside className={cn("bg-white border-r border-slate-200 flex flex-col p-4 justify-between h-screen", className)}>
      <div className="space-y-6">
        {/* Branding header */}
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">M</div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-none">Medivox</h1>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Clinic Console</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-4">
          {navItems.map((group) => (
            <div key={group.group} className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 block">
                {group.group}
              </span>
              {group.items.map((item) => {
                const Icon = IconMap[item.icon as keyof typeof IconMap];
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                      isActive ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </div>
                    {item.badge ? (
                      <span className="bg-slate-200 text-slate-700 px-2 py-0.5 text-xs rounded-full font-semibold">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Branding details */}
      <div className="border-t border-slate-100 pt-4 px-2 space-y-1">
        <p className="text-xs text-slate-500">Voice by Rock8 • WhatsApp</p>
        <p className="text-[10px] text-slate-400">Self-hosted • data stays here</p>
      </div>
    </aside>
  );
};
```

---

## 18. Header

The Global Header acts as the filter command center:

```tsx
import React from 'react';
import { useUIStore } from '../store/uiStore';

export const Header: React.FC<{ className?: string }> = ({ className }) => {
  const { selectedDoctor, setSelectedDoctor, selectedLocation } = useUIStore();

  return (
    <header className={`${className} px-6 flex justify-between items-center bg-white border-b border-slate-200`}>
      {/* Clinic Name Card */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center font-bold">
          S
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 leading-tight">{selectedLocation}</h2>
          <p className="text-xs text-slate-400">Indiranagar, Bengaluru</p>
        </div>
      </div>

      {/* Context Actions */}
      <div className="flex items-center gap-3">
        {/* Metric highlight */}
        <span className="text-xs border border-slate-200 px-3 py-1.5 rounded-full bg-slate-50 font-medium text-slate-600">
          9 languages active
        </span>

        {/* Doctor dropdown selector */}
        <select
          value={selectedDoctor}
          onChange={(e) => setSelectedDoctor(e.target.value)}
          className="text-xs border border-slate-200 px-3 py-1.5 rounded-full bg-slate-50 font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
        >
          <option>Dr. Rao</option>
          <option>Dr. Verma</option>
          <option>Dr. Nair</option>
        </select>
      </div>
    </header>
  );
};
```

---

## 19. Dashboard

The Dashboard provides visual representation of recovered revenues, follow-up metrics, funnel structures, and conversion indicators.

```tsx
import React from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* View Title */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-500">Sunday, 12 July 2026</p>
        </div>
        <Button variant="primary">+ New follow-up campaign</Button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 space-y-2">
          <span className="text-xs font-medium text-slate-500">Revenue recovered</span>
          <p className="text-2xl font-bold">₹4,82,600</p>
          <span className="text-xs text-green-600 font-semibold">↑ 28% vs last month</span>
        </Card>
        <Card className="p-6 space-y-2">
          <span className="text-xs font-medium text-slate-500">Follow-ups due</span>
          <p className="text-2xl font-bold">37</p>
          <span className="text-xs text-slate-500 font-medium">across 4 specialties</span>
        </Card>
        <Card className="p-6 space-y-2">
          <span className="text-xs font-medium text-slate-500">Calls today</span>
          <p className="text-2xl font-bold">128</p>
          <span className="text-xs text-slate-500 font-medium">In 71 • Out 57 • AI 83%</span>
        </Card>
        <Card className="p-6 space-y-2">
          <span className="text-xs font-medium text-slate-500">No-shows recovered</span>
          <p className="text-2xl font-bold">19 / 26</p>
          <span className="text-xs text-green-600 font-semibold">73% recovery</span>
        </Card>
      </div>

      {/* Visual Analytics Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Funnel Widget */}
        <Card className="p-6 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold">Follow-up funnel</h3>
          <div className="space-y-3">
            {[
              { label: 'Due', count: 420, pct: '100%', color: 'bg-slate-900' },
              { label: 'Contacted', count: 361, pct: '85%', color: 'bg-slate-800' },
              { label: 'Confirmed', count: 258, pct: '61%', color: 'bg-slate-700' },
              { label: 'Booked', count: 218, pct: '51%', color: 'bg-slate-600' },
              { label: 'Revenue ₹3.4L', count: 184, pct: '43%', color: 'bg-green-600' }
            ].map((bar) => (
              <div key={bar.label} className="flex items-center text-sm">
                <span className="w-28 text-slate-600 font-medium">{bar.label}</span>
                <div className="flex-1 bg-slate-100 h-6 rounded-md overflow-hidden relative mr-4">
                  <div className={`h-full ${bar.color}`} style={{ width: bar.pct }} />
                </div>
                <span className="w-8 text-right font-bold text-slate-900">{bar.count}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Channel Conversions List */}
        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold">Channel conversion</h3>
          <div className="space-y-4">
            {[
              { label: 'WhatsApp nudge', pct: 63 },
              { label: 'Rock8 AI voice', pct: 71 },
              { label: 'SMS fallback', pct: 22 }
            ].map((ch) => (
              <div key={ch.label} className="space-y-1">
                <div className="flex justify-between text-sm font-semibold">
                  <span>{ch.label}</span>
                  <span>{ch.pct}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-slate-900 h-full rounded-full" style={{ width: `${ch.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-4 leading-normal">
            AI voice in the patient's language converts +8% over WhatsApp for chronic-care recalls.
          </p>
        </Card>
      </div>
    </div>
  );
};
```

---

## 20. Patients & 21. Patient 360 (Drawer)

The Patients directory interfaces directly with a custom drawer containing patient profiles, visit history, call metrics, and invoices.

```tsx
import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useUIStore } from '../store/uiStore';

const initialPatientsList = [
  { id: '1', name: 'रमेश कुमार', age: 52, gender: 'M', lang: 'हिन्दी', abha: '14-2891-••••-3372', condition: 'Diabetes, HTN', last: '12 Apr', next: 'Thu 5 PM', ltv: '₹18,400', dues: '—' },
  { id: '2', name: 'Lakshmi Nair', age: 34, gender: 'F', lang: 'മലയാളം', abha: '14-6620-••••-1180', condition: 'Post-op', last: '28 Jun', next: 'Thu 5 PM', ltv: '₹9,200', dues: '₹600' },
  { id: '3', name: 'குமார் S', age: 45, gender: 'M', lang: 'தமிழ்', abha: '14-1102-••••-8830', condition: 'Cardiac', last: '02 Jul', next: 'Due', ltv: '₹31,700', dues: '—' },
  { id: '4', name: 'Anita Deshmukh', age: 29, gender: 'F', lang: 'मराठी', abha: '14-9043-••••-2261', condition: 'Antenatal', last: '05 Jul', next: 'This week', ltv: '₹4,500', dues: '—' }
];

export const Patients: React.FC = () => {
  const { setSelectedPatientId } = useUIStore();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Patients</h1>
          <p className="text-sm text-slate-500">Click a patient for full history.</p>
        </div>
        <Button variant="primary">New patient</Button>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
              <th className="py-3.5 px-6">Patient</th>
              <th className="py-3.5 px-6">ABHA</th>
              <th className="py-3.5 px-6">Conditions</th>
              <th className="py-3.5 px-6">Last visit</th>
              <th className="py-3.5 px-6">Next</th>
              <th className="py-3.5 px-6">LTV</th>
              <th className="py-3.5 px-6">Dues</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialPatientsList.map((p) => (
              <tr 
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className="hover:bg-slate-50 cursor-pointer"
              >
                <td className="py-4 px-6">
                  <div className="font-bold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.age}{p.gender} • {p.lang}</div>
                </td>
                <td className="py-4 px-6 font-medium text-slate-600">{p.abha}</td>
                <td className="py-4 px-6">
                  <span className="px-2.5 py-1 text-xs border border-slate-200 rounded-full bg-slate-50 text-slate-600">
                    {p.condition}
                  </span>
                </td>
                <td className="py-4 px-6 text-slate-600">{p.last}</td>
                <td className="py-4 px-6">
                  <Badge variant={p.next === 'Due' ? 'warning' : 'success'}>{p.next}</Badge>
                </td>
                <td className="py-4 px-6 font-bold text-slate-900">{p.ltv}</td>
                <td className="py-4 px-6 font-semibold text-amber-600">{p.dues}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
```

### Patient 360 Detail Drawer Component (`src/components/PatientDrawer.tsx`)
```tsx
import React from 'react';
import { useUIStore } from '../store/uiStore';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

export const PatientDrawer: React.FC = () => {
  const { selectedPatientId, setSelectedPatientId } = useUIStore();

  if (!selectedPatientId) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-xs transition-opacity" 
        onClick={() => setSelectedPatientId(null)}
      />

      {/* Drawer content body */}
      <div className="w-full max-w-lg bg-white h-full relative z-10 shadow-2xl flex flex-col p-6 overflow-y-auto border-l border-slate-200">
        {/* Header section */}
        <div className="flex justify-between items-start pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">குமார் S</h2>
            <p className="text-sm text-slate-500">45M • தமிழ்</p>
            <div className="mt-1.5">
              <Badge variant="success">ABHA 14-1102-••••-8830</Badge>
            </div>
          </div>
          <button 
            className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
            onClick={() => setSelectedPatientId(null)}
          >
            ✕
          </button>
        </div>

        {/* Action Panel */}
        <div className="flex gap-2 py-4">
          <Button variant="primary">Book appointment</Button>
          <Button variant="secondary">Initiate AI call</Button>
          <Button variant="secondary">Edit</Button>
        </div>

        {/* mini-stats grid */}
        <div className="grid grid-cols-3 gap-4 pb-6">
          <Card className="p-4 text-center">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Visits</span>
            <p className="text-xl font-bold">6</p>
          </Card>
          <Card className="p-4 text-center">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Doctors</span>
            <p className="text-xl font-bold">2</p>
          </Card>
          <Card className="p-4 text-center">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Last visit</span>
            <p className="text-sm font-bold pt-1">02 Jul</p>
          </Card>
        </div>

        {/* History Timelines */}
        <div className="space-y-6 flex-1">
          {/* Appointments */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Appointments</h4>
            <div className="border-l-2 border-slate-200 pl-4 space-y-4">
              <div className="relative">
                <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-blue-600" />
                <div className="flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">Dr. Rao</p>
                    <p className="text-xs text-slate-400">Due • 17:00</p>
                  </div>
                  <Badge variant="info">Scheduled</Badge>
                </div>
              </div>
              <div className="relative">
                <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-slate-300" />
                <div className="flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-700">Dr. Rao</p>
                    <p className="text-xs text-slate-400">12 Apr • 17:30</p>
                  </div>
                  <Badge variant="muted">Closed</Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Follow-ups */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Follow-Ups</h4>
            <Card className="p-4 flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold">HbA1c review</p>
                <p className="text-xs text-slate-500">due now</p>
              </div>
              <Badge variant="warning">Due</Badge>
            </Card>
          </div>

          {/* Call Logs */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Calls</h4>
            <Card className="p-4 flex justify-between items-center border-l-4 border-l-green-500">
              <div>
                <p className="text-sm font-semibold">Outgoing call</p>
                <p className="text-xs text-slate-500">3:42</p>
              </div>
              <Badge variant="success">Appointment Booked</Badge>
            </Card>
          </div>

          {/* Invoices */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Billing</h4>
            <div className="flex justify-between text-sm font-semibold border-t border-slate-100 pt-3">
              <span>INV-2461 • Consultation</span>
              <span>₹800</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## 22. Doctors & 23. Appointments & 24. Calendar

The Calendar grid structures schedules across seven columns corresponding to week dates, integrating appointment details inside rendering hooks.

```tsx
import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const appointmentsMock = {
  '11': [
    { time: '10:00', doctor: 'Rao' },
    { time: '10:20', doctor: 'Rao' },
    { time: '17:00', doctor: 'Nair' }
  ],
  '13': [
    { time: '10:00', doctor: 'Rao' },
    { time: '11:15', doctor: 'Verma' }
  ],
  '14': [
    { time: '17:00', doctor: 'Rao' }
  ],
  '16': [
    { time: '09:30', doctor: 'Verma' },
    { time: '10:00', doctor: 'Verma' },
    { time: '16:00', doctor: 'Nair' }
  ],
  '18': [
    { time: '10:00', doctor: 'Rao' }
  ]
};

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarView: React.FC = () => {
  // Static rendering parameters for July 2026
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);
  const offsetDays = ['29', '30']; // Offset elements to pad starting cells

  return (
    <div className="space-y-6">
      {/* Calendar Header Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">July 2026</h1>
          <p className="text-sm text-slate-500">Appointments by day.</p>
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          <Button size="sm" variant="ghost">&lt;</Button>
          <Button size="sm" variant="ghost">Today</Button>
          <Button size="sm" variant="ghost">&gt;</Button>
        </div>
      </div>

      {/* Main Grid Frame */}
      <Card className="p-4">
        {/* Calendar Grid Headers */}
        <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 uppercase py-2 border-b border-slate-100">
          {weekDays.map(day => <div key={day}>{day}</div>)}
        </div>

        {/* Calendar Cells Grid */}
        <div className="grid grid-cols-7 gap-px bg-slate-200 mt-2">
          {/* Pad offset days */}
          {offsetDays.map(d => (
            <div key={`offset-${d}`} className="bg-slate-50/50 p-3 h-32 text-slate-400 text-sm font-medium">
              {d}
            </div>
          ))}

          {/* Month days */}
          {daysInMonth.map(day => {
            const dayStr = String(day);
            const dayApps = appointmentsMock[dayStr as keyof typeof appointmentsMock] || [];
            const isToday = day === 13; // Set static active marker

            return (
              <div key={day} className="bg-white p-2.5 h-32 flex flex-col gap-1 border border-slate-100 hover:bg-slate-50/50 transition-colors">
                <span className={`w-6 h-6 flex items-center justify-center text-sm font-semibold rounded-full ${
                  isToday ? 'bg-slate-900 text-white' : 'text-slate-700'
                }`}>
                  {day}
                </span>

                {/* Day Appointment Badges */}
                <div className="flex-1 overflow-y-auto space-y-1.5 mt-1">
                  {dayApps.map((ap, i) => (
                    <div 
                      key={i} 
                      className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md leading-tight"
                    >
                      {ap.time} {ap.doctor}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
```

---

## 25. Queue

The Live Token Queue presents token status distributions (serving vs. waiting) and triggers updates to advance queue counters.

```tsx
import React from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const queueItems = [
  { token: '04', name: 'Ganesh P.', type: 'Booked', status: 'Seen • 09:58', sideText: 'done', isServing: false },
  { token: '05', name: 'रमेश कुमार', type: 'AI-booked', status: 'In consultation', sideText: 'serving', isServing: true },
  { token: '06', name: 'Priya M.', type: 'Booked', status: 'Checked in', sideText: '~8 min', isServing: false },
  { token: '07', name: 'Walk-in', type: 'Walk-in', status: 'Token 10:12', sideText: '~16 min', isServing: false },
  { token: '08', name: 'Lakshmi Nair', type: 'Booked', status: 'On the way', sideText: '~24 min', isServing: false },
  { token: '09', name: 'Walk-in', type: 'Walk-in', status: 'Token 10:20', sideText: '~32 min', isServing: false }
];

export const LiveQueue: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Live queue • Dr. Rao</h1>
          <p className="text-sm text-slate-500">General Medicine • 10:00–11:00 AM</p>
        </div>
        <Button variant="primary">Mark seen, call next</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Token Queue Stack */}
        <div className="lg:col-span-2">
          <Card className="p-4 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Token queue</h3>
              <Badge variant="success">● Live</Badge>
            </div>
            <div className="space-y-3">
              {queueItems.map((item) => (
                <div 
                  key={item.token}
                  className={`flex items-center justify-between p-3.5 rounded-lg border transition-all ${
                    item.isServing 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-md transform scale-[1.01]' 
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                      item.isServing ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.token}
                    </span>
                    <div>
                      <div className="font-bold text-sm flex items-center gap-2">
                        {item.name}
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                          item.isServing 
                            ? 'bg-slate-800 border-slate-700 text-slate-200' 
                            : 'bg-blue-50 border-blue-200 text-blue-700'
                        }`}>
                          {item.type}
                        </span>
                      </div>
                      <p className={`text-xs ${item.isServing ? 'text-slate-300' : 'text-slate-400'}`}>
                        {item.status}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${item.isServing ? 'text-green-400' : 'text-slate-500'}`}>
                    {item.sideText}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Serving Summary Column */}
        <Card className="p-6 text-center space-y-6 flex flex-col justify-center">
          <div className="space-y-1">
            <h1 className="text-6xl font-bold text-slate-900">#5</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">now serving</p>
          </div>
          <div className="border-t border-slate-100 pt-6 space-y-4 text-left">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">Waiting</span>
              <span className="font-bold text-slate-900">11</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">Avg. consult</span>
              <span className="font-bold text-slate-900">7.5 min</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">Walk-ins today</span>
              <span className="font-bold text-slate-900">6</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
```

---

## 26. Calls & 27. Leads & 28. Billing

This section covers specific logs for call records, leads processing, and invoice tracking.

### 26.1 Calls Page Component (`src/pages/CallLogs.tsx`)
```tsx
import React from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const callLogsList = [
  { dir: 'Out', caller: 'रमेश कुमार', tag: 'Follow-up recall', agent: 'Rock8 AI', lang: 'हिन्दी', dur: '3:42', outcome: 'Appointment Booked', outStyle: 'success' },
  { dir: 'In', caller: 'Priya Menon', tag: 'New enquiry', agent: 'Rock8 AI', lang: 'English', dur: '2:05', outcome: 'Lead Created', outStyle: 'info' },
  { dir: 'In', caller: 'குமார் S', tag: 'Reschedule', agent: 'Rock8 AI', lang: 'தமிழ்', dur: '1:38', outcome: 'Rescheduled', outStyle: 'success' },
  { dir: 'Out', caller: 'Faisal Khan', tag: 'No-show recovery', agent: 'Rock8 AI', lang: 'हिन्दी', dur: '0:48', outcome: 'Callback', outStyle: 'warning' },
  { dir: 'In', caller: 'Anita Deshmukh', tag: 'Billing query', agent: 'Human • Reena', lang: 'मराठी', dur: '4:11', outcome: 'Resolved', outStyle: 'muted' }
];

export const CallLogs: React.FC = () => {
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-left text-sm border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
            <th className="py-3 px-6">Direction</th>
            <th className="py-3 px-6">Caller</th>
            <th className="py-3 px-6">Agent</th>
            <th className="py-3 px-6">Lang</th>
            <th className="py-3 px-6">Duration</th>
            <th className="py-3 px-6">Outcome</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {callLogsList.map((log, i) => (
            <tr key={i} className="hover:bg-slate-50">
              <td className="py-4 px-6 flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                  log.dir === 'In' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  {log.dir === 'In' ? '↙' : '↗'}
                </span>
                <span className="font-bold text-slate-800">{log.dir}</span>
              </td>
              <td className="py-4 px-6">
                <div className="font-bold text-slate-900">{log.caller}</div>
                <div className="text-xs text-slate-400">{log.tag}</div>
              </td>
              <td className="py-4 px-6">
                <span className="px-2 py-0.5 text-xs border border-violet-200 bg-violet-50 text-violet-700 rounded-full font-medium">
                  {log.agent}
                </span>
              </td>
              <td className="py-4 px-6 text-slate-500 font-medium">{log.lang}</td>
              <td className="py-4 px-6 text-slate-600 font-semibold">{log.dur}</td>
              <td className="py-4 px-6">
                <Badge variant={log.outStyle as any}>{log.outcome}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};
```

---

## 29. Settings

The Settings interface handles prompt variables and multi-lingual options for the LLM voice agent.

```tsx
import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const Settings: React.FC = () => {
  const [languages, setLanguages] = useState([
    { id: 'en', label: 'English', active: true },
    { id: 'hi', label: 'हिन्दी Hindi', active: true },
    { id: 'ta', label: 'தமிழ் Tamil', active: true },
    { id: 'ml', label: 'മലയാളം Malayalam', active: false },
    { id: 'kn', label: 'ಕನ್ನಡ Kannada', active: false },
    { id: 'te', label: 'తెలుగు Telugu', active: false }
  ]);

  const toggleLanguage = (id: string) => {
    setLanguages(langs => langs.map(l => l.id === id ? { ...l, active: !l.active } : l));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-slate-500">Languages and AI agent prompts.</p>
      </div>

      {/* Languages Speeches */}
      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold">Languages the AI speaks</h3>
        <div className="flex flex-wrap gap-2.5">
          {languages.map((lang) => (
            <button
              key={lang.id}
              onClick={() => toggleLanguage(lang.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all flex items-center gap-2 ${
                lang.active 
                  ? 'bg-teal-50 border-teal-300 text-teal-700' 
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${lang.active ? 'bg-teal-600' : 'bg-slate-300'}`} />
              {lang.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Prompts config */}
      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold">AI agent prompts</h3>
        <div className="space-y-4 max-w-3xl">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Agent (purpose & language)</label>
            <select className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
              <option>Follow-up • Hindi</option>
              <option>Booking • English</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">First greeting</label>
            <input 
              type="text"
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium"
              defaultValue="नमस्ते {patient_name}, Sunrise Polyclinic से आपके फ़ॉलो-अप के बारे में।"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">System prompt</label>
            <textarea 
              rows={4}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm leading-relaxed"
              defaultValue="आप {patient_name} से हिंदी में {reason} के बारे में बात कर रहे हैं। फ़ॉलो-अप ड्यू है यह समझाएँ, डॉक्टर के अगले स्लॉट समझाएँ, और book_appointment से बुक करें। चिकित्सा सलाह न दें।"
            />
          </div>
        </div>
      </Card>
    </div>
  );
};
```

---

## 30. Future AI Pages

Medivox v2 is designed to incorporate advanced AI functionalities seamlessly:

1.  **AI Voice Transcripts & Analytics**:
    A detailed view displaying voice call audio waveforms alongside synchronized language translations, sentiment changes, and call milestones.
2.  **Conversational Prompt Sandbox**:
    An interactive editor allowing clinic managers to simulate and test custom prompt variables inside a mock WebRTC dialer frame before saving prompts live.
3.  **Patient Health Recalls Predictor**:
    An analytical dashboard combining patient records and historical follow-ups to predict no-show probabilities, helping staff schedule pre-emptive calls.

---

> [!NOTE]
> This master document outlines the absolute design and layout tokens for development. All react pages, store models, and styling grids must map directly to the patterns defined in this frontend bible.
