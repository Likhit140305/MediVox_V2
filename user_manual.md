# Medivox Visual User Manual

Welcome to the Medivox Healthcare platform. This manual walks you through how to register, sign in, configure schedules, and manage daily clinic flows.

---

## 🚀 How to Register

To set up your clinic on Medivox, follow these steps:

1. Navigate to `/signup` on your browser.
2. In the right panel of the screen, fill in your registration details:
   - **Clinic Name**: The official name of your healthcare facility.
   - **Your Full Name**: Your name (e.g. Dr. Arjun Sharma).
   - **Email Address**: Your primary clinical contact email.
   - **Password**: Choose a strong, secure password.
3. Toggle the **"I am also a doctor here"** option if you will be treating patients and require access to the Doctor Workspace as well as the Admin Console.
4. Click **Create account**.
5. Check your email inbox for a verification link and click it to activate your account.

![Medivox Registration Interface](./docs/assets/medivox_register_mockup.png)

---

## 🔑 How to Sign In

Once verified, access your clinical workspace:

1. Navigate to `/login`.
2. Input your registered **Email address** and **Password**.
3. Click **Sign in** to open your workspace dashboard.
4. If you forget your password, click the **Forgot password?** link directly above the password input to trigger a secure reset email.

![Medivox Sign-In Interface](./docs/assets/medivox_signin_mockup.png)

---

## 📅 Calendar and Workspace Layout

Medivox consolidates schedules, patient records, and the live queue in a unified interface:

- **Sidebar Navigation**: Quickly switch between Dashboard, Live Queue, Calendar, Patients, Reports, and Settings.
- **Weekly Schedule View**: Color-coded blocks show scheduled (blue), checked-in (amber), and completed (green) appointments.
- **Live Queue Panel**: Tracks real-time token states and waiting lists.

![Medivox Clinical Dashboard](./docs/assets/medivox_dashboard_mockup.png)

---

## ⚙️ How to Configure Doctor Working Days

To prevent bookings on days the doctor is away:

1. Open the **Doctor Workspace** settings tab.
2. Go to the **Availability Settings** panel.
3. Use the presets (**Weekdays**, **Weekends**, or **Every Day**) or check specific boxes to select the doctor's custom schedule.
4. Click **Save settings**.
5. The calendar will automatically gray out and block any appointment scheduling on the deselected days.
