# Medivox API Documentation

## Overview
All endpoints require authentication (JWT Cookie) and enforce strict tenant scoping. A user authenticated under Clinic A can **never** access, modify, or delete a record belonging to Clinic B. Attempting cross-clinic access will result in a `404 Not Found` to prevent data leakage and enumeration.

> [!IMPORTANT]
> All endpoints use the `ClinicScopedModelViewSet` base, meaning any modifications to sensitive fields are automatically captured in the audit logs (`DataChangeEvent`), and deleted items are soft-archived via the `is_active` boolean rather than hard-deleted. We also track reads (views) of sensitive data (like `SymptomSummary` and `ClinicalNote`).

---

---

## 1. Authentication & Identity API
**Base URL:** `/api/v1/auth/`

### Endpoints
- **`POST /login/`**: Authenticates a user and sets HTTP-only `mvx_access` and `mvx_refresh` cookies.
- **`POST /logout/`**: Clears all authentication cookies and revokes active sessions.
- **`POST /refresh/`**: Rotates the `mvx_access` token if the `mvx_refresh` cookie is valid.
- **`GET /me/`**: Returns the currently authenticated user's profile, including their `role`, `clinic_name`, and `membership_status`.
- **`PATCH /me/`**: Allows the user to update non-sensitive profile information (e.g., `full_name`). *Note: Role escalation is blocked.*

---

## 2. Invites & Team Management API
**Base URL:** `/api/v1/accounts/`
**Supported Roles:** Clinic Admin

### Endpoints
- **`POST /invites/`**: Generates a secure invite link for a new team member. Enforces concurrent seat limits against the clinic's active subscription plan.
- **`GET /team/`**: Returns the clinic's active team members, current seat usage, and limits.
- **`POST /users/{id}/deactivate/`**: Suspends a user's access and reclaims their seat for a new invite.
- **`POST /users/{id}/reactivate/`**: Restores a suspended user (if seat limits allow).

---

## 3. Patients API
**Base URL:** `/api/v1/patients/`  
**Supported Roles:** Clinic Admin, Receptionist, Doctor (Scoped to only patients they've had clinical encounters with).

### Features
- **Pagination:** 20 records per page (configurable via `?page_size=`).
- **Ordering:** `full_name`, `created_at`, `date_of_birth`
- **Search (`?search=`):** Matches against `full_name`, `phone`, `abha_number`, `email`.
- **Filters:**
  - `?gender={exact}`
  - `?is_active={bool}`
  - `?date_of_birth_after={YYYY-MM-DD}`
  - `?date_of_birth_before={YYYY-MM-DD}`
  - `?preferred_language={exact}`

---

## 4. Doctors API
**Base URL:** `/api/v1/doctors/`  
**Supported Roles:** Clinic Admin, Receptionist.

### Features
- **Pagination:** 20 records per page.
- **Ordering:** `full_name`, `specialty`, `created_at`, `consultation_minutes`
- **Search (`?search=`):** Matches against `full_name`, `specialty`.
- **Filters:**
  - `?specialty={icontains}`
  - `?is_active={bool}`
  - `?consultation_minutes={exact}`
  - `?consultation_minutes_gte={number}`
  - `?consultation_minutes_lte={number}`

---

## 5. Appointments API
**Base URL:** `/api/v1/appointments/`  
**Supported Roles:** Doctor, Receptionist. (Doctors can only see their own appointments).

### Features
- **Pagination:** 20 records per page.
- **Ordering:** `starts_at`, `status`, `created_at`
- **Search (`?search=`):** Matches against patient name, doctor name, and `reason`.
- **Filters:**
  - `?status={exact}`
  - `?source={exact}`
  - `?starts_at_after={datetime}`
  - `?starts_at_before={datetime}`
  - `?ends_at_after={datetime}`
  - `?ends_at_before={datetime}`
  - `?patient={id}`
  - `?doctor={id}`

---

## 6. Queue Management API
**Base URL:** `/api/v1/queue/`  
**Supported Roles:** Doctor, Receptionist. (Doctors can only see their own queue).

### Actions
- **`POST /api/v1/queue/{id}/check_in/`**: Receptionist only. Marks a `WAITING` token as checked-in.
- **`POST /api/v1/queue/{id}/mark_seen/`**: Doctor only. Marks a token as `SEEN`.
- **`POST /api/v1/queue/call_next/`**: Receptionist only. Calls the next waiting patient for a specific doctor.

### Features
- **Ordering:** `service_date`, `token_number`, `status`, `created_at`
- **Search (`?search=`):** Matches against patient and doctor names.
- **Filters:**
  - `?status={exact}`
  - `?service_date_after={date}`
  - `?service_date_before={date}`
  - `?patient={id}`
  - `?doctor={id}`
  - `?is_active={bool}`

---

## 7. Follow-ups & Campaigns API
**Follow-ups URL:** `/api/v1/followups/followups/`  
**Campaigns URL:** `/api/v1/followups/campaigns/`  
**Supported Roles:** Doctor, Receptionist.

### Follow-Up Features
- **Ordering:** `scheduled_for`, `status`, `created_at`
- **Search (`?search=`):** Matches against patient name, notes, and outcome.
- **Filters:**
  - `?status={exact}`, `?method={exact}`, `?patient={id}`, `?doctor={id}`, `?campaign={id}`
  - `?scheduled_for_after={datetime}`
  - `?scheduled_for_before={datetime}`

### Campaign Features
- **Ordering:** `name`, `created_at`, `start_date`, `status`
- **Search (`?search=`):** Matches against `name`, `description`.
- **Filters:**
  - `?status={exact}`
  - `?start_date_after={date}`, `?start_date_before={date}`

---

## 8. AI Agent Configurations API
**Base URL:** `/api/v1/ai/agent-configurations/`  
**Supported Roles:** Clinic Admin ONLY.

### Features
- **Ordering:** `purpose`, `language`, `created_at`
- **Search (`?search=`):** Matches against `purpose`, `first_greeting`.
- **Filters:**
  - `?purpose={icontains}`
  - `?language={exact}`
  - `?is_active={bool}`

---

## 9. Clinical Data Layer
**Base URL:** `/api/v1/clinical/`  
**Supported Roles:** Doctor ONLY.

### Endpoints
- **`/encounters/`**: Patient encounters.
- **`/symptom-summaries/`**: AI-generated call summaries.
- **`/clinical-notes/`**: Doctor authored notes.
- **`/health-records/`**: Patient history (allergies, vitals, meds).
- **`/attachments/`**: Uploaded attachments.

### AI Summary Workflow
The `SymptomSummary` records support specific workflow actions that generate audit logs for `update`:
- **`POST /api/v1/clinical/symptom-summaries/{id}/approve/`**: Mark a pending summary as approved.
- **`POST /api/v1/clinical/symptom-summaries/{id}/reject/`**: Mark a pending summary as rejected.
- **`POST /api/v1/clinical/symptom-summaries/{id}/edit_summary/`**: Accepts `{"summary_text": "..."}` to edit and mark as edited.

### Auditing
- Views (`GET` requests to a specific ID) of `SymptomSummary` and `ClinicalNote` are explicitly tracked in the audit log under the action `"read"`.

---

## 10. Secure Reporting & Exports API
**Base URL:** `/api/v1/reports/`
**Supported Roles:** Clinic Admin, Receptionist, Doctor (Scoped strictly via `allowed_roles` on the template).

### Endpoints
- **`/templates/`**: Returns available report templates filtered dynamically down to the user's role.
- **`/executions/`**: Manages the generated instances of a report.

### Export Workflow
1. **Trigger Generation:**
   ```http
   POST /api/v1/reports/executions/generate_from_template/
   {"template_id": 1, "parameters": {}}
   ```
   *Returns HTTP 202 Accepted. The task is queued via Celery.*

2. **Acquire Signed URL:**
   Once the execution `status` is `completed`:
   ```http
   POST /api/v1/reports/executions/{id}/signed_download/
   ```
   *Returns a time-limited tokenized URL (e.g., `/download/?token=x...y...z`). Logs an `AuthEvent` of `DATA_EXPORTED`.*

3. **Download File:**
   ```http
   GET /api/v1/reports/executions/{id}/download/?token=x...y...z
   ```
   *Downloads the PDF/CSV, increments `download_count`, invalidates the single-use token, and logs a `DataChangeEvent` with action `download`.*

---

## 11. Dashboard & Real-Time Queue Analytics
**Base URL:** `/api/v1/reports/`

### `GET /dashboard/`
**Supported Roles:** Clinic Admin ONLY.
Provides real-time aggregate clinic metrics computed dynamically from PostgreSQL tables.
- **`appointments`**: `total`, `today`, `by_status`, and `completion_rate`.
- **`followups`**: `total`, `due_today`, `by_status`, and `conversion_rate`.
- **`queue`**: Clinic-wide queue breakdown (Wait/Served) and average wait time.

### `GET /live-queue/`
**Supported Roles:** Doctor, Receptionist, Clinic Admin.
Provides real-time authenticated polling for the active day's queue.
- Computes `average_wait_seconds` from check-in vs. service timestamp.
- Supplies a `poll_after_seconds` integer directive instructing clients when to next poll (e.g., `10` seconds) to avoid server overload.
