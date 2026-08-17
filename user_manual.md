# Medivox User Manual

Welcome to the Medivox Healthcare platform. This manual walks you through how to register, sign in, configure schedules, and manage daily clinic flows using the different functional workspaces.

---

## 🚀 How to Register

To set up your clinic or join an existing clinic on Medivox, follow these steps:

1. Navigate to `/signup` on your browser.
2. In the right panel of the screen, fill in your registration details:
   - **Clinic Name**: The official name of your healthcare facility.
   - **Your Full Name**: Your name (e.g., Dr. Arjun Sharma).
   - **Email Address**: Your primary clinical contact email.
   - **Password**: Choose a strong, secure password.
3. Toggle the **"I am also a doctor here"** option if you will be treating patients and require access to the Doctor Workspace as well as the Admin Console.
4. Click **Create account**.
5. Check your email inbox for a verification link and click it to activate your account.

![Medivox Registration Interface](file:///d:/Desktop/Backup_V2/docs/assets/medivox_register_mockup.png)

---

## 🔑 How to Sign In

Once verified, access your clinical workspace:

1. Navigate to `/login`.
2. Input your registered **Email address** and **Password**.
   - *Example Doctor*: `suraj@gmail.com`
   - *Example Receptionist*: `meher@gmail.com`
   - *Example Admin*: `lphegde2005@gmail.com`
3. Click **Sign in** to open your workspace dashboard.
4. If you forget your password, click the **Forgot password?** link directly above the password input to trigger a secure reset email.

![Medivox Sign-In Interface](file:///d:/Desktop/Backup_V2/docs/assets/medivox_signin_mockup.png)

---

## 📅 Doctor Workspace Layout

Medivox consolidates schedules, patient records, and the live queue in a unified interface designed specifically for doctors:

- **Sidebar Navigation**: Quickly switch between Dashboard, Live Queue, Calendar, Patients, Reports, and Settings.
- **Weekly Schedule View**: Color-coded blocks show scheduled (blue), checked-in (amber), and completed (green) appointments.
- **Live Queue Panel**: Tracks real-time token states and waiting lists.
- **Workspace Toggle**: Only the currently logged-in doctor's appointments and calendar will be shown when the workspace is active, ensuring patient privacy and focused scheduling.

![Medivox Clinical Dashboard](file:///d:/Desktop/Backup_V2/docs/assets/medivox_dashboard_mockup.png)

---

## 🏥 Receptionist Dashboard & Daily Queue

The Receptionist interface provides tools for patient onboarding and front-desk management:

- **Global Queue View**: Receptionists can see all patients waiting across multiple doctors.
- **Patient Registration Form**: Quickly add new walk-in patients to the system.
- **Status Updates**: Mark patients as checked in, in consultation, or completed.
- **Real-time Notifications**: A notification sound will chime automatically whenever new patients are added or their statuses change, keeping the receptionist alert.

![Medivox Receptionist Dashboard](file:///d:/Desktop/Backup_V2/docs/assets/medivox_receptionist_mockup.png)

---

## ⚙️ How to Configure Doctor Working Days

To prevent bookings on days the doctor is away:

1. Open the **Doctor Workspace** settings tab.
2. Go to the **Availability Settings** panel.
3. Use the presets (**Weekdays**, **Weekends**, or **Every Day**) or check specific boxes to select the doctor's custom schedule.
4. Click **Save settings**.
5. The calendar will automatically gray out and block any appointment scheduling on the deselected days.

---

## 🔔 Real-time Workflow Features

1. **Audio Notifications**: Both Receptionist and Doctor dashboards trigger notification chimes when critical updates occur (e.g., patient added, status change).
2. **Instant Syncing**: If a receptionist checks a patient in, the token status instantly updates on the doctor's Live Queue without needing to refresh the page.
3. **Workspace Isolation**: Doctors only see calendars configured to them unless explicitly overridden in the global settings.

This documentation captures the end-to-end flow of the Medivox Application.
