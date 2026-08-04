# Medivox — Permission & Plan Matrix (Phase 0 Lock)

> **Status:** LOCKED — do not alter without a formal product decision.  
> **Last updated:** 2026-08-02 (v1.1 — all Phase 0 open items resolved)  
> **Source of truth for:** roles, seat limits, feature access, AI summary rules, data retention.

---

## 1. Roles

| Role | Created by | Description |
|---|---|---|
| `clinic_admin` | Auto-assigned on signup | Full control over their clinic's workspace. Counts as 1 admin seat. |
| `receptionist` | Invited by `clinic_admin` | Front-desk operations — scheduling, queue, patient registration. |
| `doctor` | Invited by `clinic_admin` | Clinical operations — scoped strictly to their own patients & encounters. |

> [!IMPORTANT]
> **Signup rule (locked):** The user who completes the clinic signup form is _always_ assigned `clinic_admin`. This is enforced in [`signup_clinic_admin()`](file:///d:/Desktop/Backup_V2/medivox-be/accounts/services.py#L163-L178) in `accounts/services.py`. No other role can be granted at signup time.

---

## 2. Membership Statuses

| Status | Counts as a seat? | Can log in? |
|---|---|---|
| `active` | ✅ Yes | ✅ Yes |
| `invited` | ✅ Yes (pending invite counts) | ❌ No (not yet accepted) |
| `suspended` | ❌ No | ❌ No |
| `archived` | ❌ No | ❌ No |

> [!NOTE]
> The seat-count check in [`create_invitation()`](file:///d:/Desktop/Backup_V2/medivox-be/accounts/services.py#L224-L289) sums `active` users **and** unexpired/unused pending invitations. This prevents seat over-provisioning through rapid batch invites.

---

## 3. Plan Seat Limits

Limits are **plan entitlements stored in the database**, not hard-coded UI logic. The `ClinicEntitlement` model supports per-clinic overrides on top of the plan defaults.

| Plan | `clinic_admin` seats | `receptionist` seats | `doctor` seats | Doctor limit source |
|---|---|---|---|---|
| **Trial** | 1 | 2 | 3 | `SubscriptionPlan.max_doctors` = 3 |
| **Growth** | 1 | 2 | 20 | `SubscriptionPlan.max_doctors` = 20 |
| **Enterprise** | configurable (per-clinic override) | configurable | configurable | `ClinicEntitlement.max_*_override` (per-clinic) |

Limit resolution order (highest precedence first):

```
ClinicEntitlement.max_*_override  →  SubscriptionPlan.max_*  →  default fallback (0)
```

#### Enterprise seat ceiling — two separate numbers (LOCKED)

Enterprise is sold as "configurable / unlimited" for pricing purposes. The system must **still** enforce a hard technical ceiling independent of what any plan or override is set to:

| Layer | Number | Who sets it |
|---|---|---|
| Marketing / contractual limit | Unlimited (e.g. `max_admins_override = 999`) | Product / Sales per contract |
| System hard ceiling | **50 admins, 100 receptionists, 500 doctors** (proposed) | Engineering / Security — not Product |

> [!CAUTION]
> **Hard-coding seat limits in frontend UI is forbidden.** The frontend must always read limits from the `GET /subscriptions/entitlement/` endpoint and render dynamically.

> [!WARNING]
> **Security rationale for the hard ceiling:** Without a system floor, a compromised Enterprise credential or a scripting error can create an unbounded number of admin accounts (each with full clinic data access) with no circuit breaker. The marketing "unlimited" and the system ceiling are deliberately kept separate — Product controls one, Security controls the other. The system ceiling values above are provisional; confirm with whoever owns security before implementation.

---

## 4. Feature Permission Matrix

Legend: ✅ Full access &nbsp;|&nbsp; 🔍 Read-only &nbsp;|&nbsp; 🔒 Scoped (own records only) &nbsp;|&nbsp; ❌ No access

### 4.1 Clinic & Subscription Management

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View clinic profile | ✅ | 🔍 | 🔍 |
| Edit clinic profile | ✅ | ❌ | ❌ |
| View current plan / entitlement | ✅ | ❌ | ❌ |
| Upgrade / change plan | ✅ | ❌ | ❌ |

### 4.2 User & Invitation Management

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View team member list | ✅ | ❌ | ❌ |
| Invite receptionist | ✅ | ❌ | ❌ |
| Invite doctor | ✅ | ❌ | ❌ |
| Invite another admin | ✅ | ❌ | ❌ |
| Revoke invitation | ✅ | ❌ | ❌ |
| Suspend / archive user | ✅ | ❌ | ❌ |
| Edit own profile | ✅ | ✅ | ✅ |
| Change own password | ✅ | ✅ | ✅ |

### 4.3 Patient Management

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| Register new patient | ✅ | ✅ | ❌ |
| Search / list all clinic patients | ✅ | ✅ | 🔒 assigned only¹ |
| View patient profile | ✅ | ✅ | 🔒 assigned only¹ |
| Edit patient profile | ✅ | ✅ | ❌ |
| Soft-delete patient | ✅ | ❌ | ❌ |

¹ A doctor sees only patients they have a `ClinicalEncounter` linked to, enforced in [`PatientViewSet.get_queryset()`](file:///d:/Desktop/Backup_V2/medivox-be/patients/views.py#L39-L51).

### 4.4 Appointments & Scheduling

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| Create appointment | ✅ | ✅ | ❌ |
| View all clinic appointments | ✅ | ✅ | 🔒 own calendar only |
| Edit / reschedule appointment | ✅ | ✅ | ❌ |
| Cancel appointment | ✅ | ✅ | ❌ |
| View own appointment calendar | ✅ | ✅ | ✅ |

### 4.5 Queue Management

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View queue | ✅ | ✅ | 🔒 own queue only |
| Add patient to queue | ✅ | ✅ | ❌ |
| Update token status | ✅ | ✅ | 🔒 own tokens only |
| Remove from queue | ✅ | ✅ | ❌ |

### 4.6 Clinical Records (Doctor-Gated)

> [!IMPORTANT]
> All endpoints in the `clinical` app use `permission_classes = [IsDoctorOnly]`. Admins and receptionists have **no ambient read access** to raw clinical records via the normal API. Admin clinical access is handled exclusively through a separate, audited export/review-request path (see below).

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| Create clinical encounter | ❌ | ❌ | 🔒 own encounters only |
| View clinical encounter | ❌ | ❌ | 🔒 own encounters only |
| Create clinical note | ❌ | ❌ | 🔒 own notes only |
| View clinical note | ❌ | ❌ | 🔒 own notes only |
| View patient health record | ❌ | ❌ | 🔒 assigned patients only |
| Add patient health record | ❌ | ❌ | 🔒 assigned patients only |
| Upload clinical attachment | ❌ | ❌ | 🔒 own encounters/patients only |
| View clinical attachment | ❌ | ❌ | 🔒 own encounters/patients only |
| **Request compliance export** | ✅ (logged) | ❌ | ❌ |

#### Admin Clinical Access — Audited Export Path (LOCKED)

`clinic_admin` does **not** share the doctor-level `get_queryset()` scope. Instead, compliance review is handled through a **purpose-specific export/review-request flow**:

- Admin submits a request (who, what records, stated reason).
- The request is logged to the audit trail before any data is returned.
- The response is a bounded export (specific patient / date range), not open browsing.
- This design is intentional: open browsing of `ClinicalNote`/`SymptomSummary` by admin would defeat the doctor-scoping built in Phase A2 and create a role that can see everything anyway.
- DPDP defensibility: a logged, purpose-specific export is auditable; ambient read access is not.

> [!NOTE]
> If quality-assurance review becomes a recurring need, model it as a formal "compliance review" flow in Phase D (Reports), not as a permission change to the clinical API.

### 4.7 AI Symptom Summaries

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View AI symptom summary | ❌ | ❌ | 🔒 own encounters only |
| Edit AI symptom summary | ❌ | ❌ | ✅ (own encounters) |
| Approve AI symptom summary | ❌ | ❌ | ✅ (own encounters) |
| Reject AI symptom summary | ❌ | ❌ | ✅ (own encounters) |

#### AI Summary Labelling Rules (Non-Negotiable)

> [!CAUTION]
> **These rules must be implemented in both UI and API layers. Violations are a compliance risk.**

1. **Always labelled:** Every AI-generated summary MUST be visibly marked with a badge/label such as `"AI-Generated Summary"`. The label must be rendered before the summary text, not hidden behind a tooltip.
2. **Always editable:** The doctor must be able to modify `summary_text` at any time via the `edit_summary` action. The UI must surface an edit affordance (pencil icon / edit button) directly on the summary card.
3. **Never presented as a diagnosis:** The summary card must display a disclaimer, e.g. _"This is an AI-generated symptom summary and does not constitute a medical diagnosis."_ The disclaimer must not be collapsible on first render.
4. **Status is always visible:** The current status (`pending`, `approved`, `edited`, `rejected`) must be shown alongside the summary using a distinct colour-coded chip.
5. **Audit trail:** Every approve / reject / edit action records `reviewed_by` and `reviewed_at`. The UI must display who last acted on the summary and when.
6. **Disclaimer is per-summary, never dismissible (LOCKED — non-negotiable):** The disclaimer in rule 3 must appear inline on every individual summary card. It is **not** a session-level banner that can be dismissed once. A doctor reviewing forty summaries in one session must see the disclaimer forty times — once per summary — without exception.

> [!CAUTION]
> **Rationale (DEC-02):** A disclaimer that can be dismissed once and then silently absent for subsequent summaries defeats its own purpose. The failure mode it is designed to prevent — automation bias, where a clinician stops treating "AI-generated, review required" as meaningful — is enabled by exactly that UX pattern. If there is ever a malpractice review, the absence of the disclaimer on a specific summary will need to be explained. There is no acceptable session-dismissal variant for this specific label.

### 4.8 Reports & Analytics

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View clinic-level reports | ✅ | ❌ | ❌ |
| Export reports | ✅ | ❌ | ❌ |
| View own performance stats | ❌ | ❌ | ✅ |

### 4.9 Follow-ups

| Feature | `clinic_admin` | `receptionist` | `doctor` |
|---|---|---|---|
| View follow-up due date & patient name | ✅ | ✅ | 🔒 own patients only |
| View clinical reason / notes / outcome | ✅ | ❌ | 🔒 own patients only |
| Create follow-up | ✅ | ✅ | ✅ |
| Update / complete follow-up | ✅ | ✅ | 🔒 own patients only |

> [!IMPORTANT]
> **Receptionist field-scoping (implementation note):** This cannot be implemented with the existing whole-endpoint `permissions.py` pattern — it requires **field-level serialization**. The `followups` app must provide either a separate `FollowUpReceptionistSerializer` (that omits `reason`, `notes`, `outcome`) or a dynamic-fields serializer that drops those fields when `request.user.role == 'receptionist'`. This is a new pattern in the codebase; flag it to the developer building the `followups` app before they start.

---

## 5. Seat Counting Rule

```
consumed_seats(role) = count(active users, role=role, is_active=True, status='active')
                     + count(pending invitations, role=role, not used, not revoked, not expired)
```

A seat is **freed** when:
- A user is suspended (`membership_status = 'suspended'`)
- A user is archived (`membership_status = 'archived'`)
- An invitation expires, is revoked, or is accepted (the accept transitions to `active` and the invite seat converts to a user seat — no double-count)

---

## 6. Authentication & Session Rules

| Rule | Value |
|---|---|
| Access token lifetime | 15 minutes |
| Refresh token lifetime | 7 days |
| Token rotation | On every refresh (old token blacklisted) |
| Email verification required | Yes — unverified users get 403 on all protected endpoints |
| Account lock after failed logins | Locked after 5 attempts; exponential back-off (cap 60 min) |
| Cookie security (production) | `HttpOnly`, `Secure`, `SameSite=Strict` |

---

## 7. Clinic Scoping

Every model in the system inherits `ClinicScopedModel`, which automatically filters all queries to the requesting user's clinic. Cross-clinic data access is **architecturally impossible** through the API layer.

---

## 8. Implementation Contracts

The following backend files are the canonical enforcement points. Any change to permissions must be made here first:

| Contract | File |
|---|---|
| Role choices | [accounts/models.py — `User.Role`](file:///d:/Desktop/Backup_V2/medivox-be/accounts/models.py#L50-L53) |
| Permission classes | [accounts/permissions.py](file:///d:/Desktop/Backup_V2/medivox-be/accounts/permissions.py) |
| Seat limit enforcement | [accounts/services.py — `create_invitation()`](file:///d:/Desktop/Backup_V2/medivox-be/accounts/services.py#L224-L262) |
| Plan seat defaults | [subscriptions/models.py — `SubscriptionPlan.get_default_plan()`](file:///d:/Desktop/Backup_V2/medivox-be/subscriptions/models.py#L23-L35) |
| Per-clinic overrides | [subscriptions/models.py — `ClinicEntitlement.get_limit()`](file:///d:/Desktop/Backup_V2/medivox-be/subscriptions/models.py#L54-L61) |
| Doctor patient scoping | [patients/views.py — `PatientViewSet.get_queryset()`](file:///d:/Desktop/Backup_V2/medivox-be/patients/views.py#L39-L51) |
| Doctor clinical scoping | [clinical/views.py — all `get_queryset()` overrides](file:///d:/Desktop/Backup_V2/medivox-be/clinical/views.py) |
| AI summary editability | [clinical/views.py — `SymptomSummaryViewSet`](file:///d:/Desktop/Backup_V2/medivox-be/clinical/views.py#L74-L152) |
| AI summary model metadata | [clinical/models.py — `SymptomSummary`](file:///d:/Desktop/Backup_V2/medivox-be/clinical/models.py#L42-L84) |
| Follow-up field scoping | `followups` app — `FollowUpReceptionistSerializer` (to be built) |
| Enterprise system ceiling | Engineering / Security (ceiling values TBC, see Section 3) |

---

## 9. Data Retention & Authorship After Deactivation

**Decision (LOCKED):** Suspending or archiving a user's login does **not** hide the clinical records they authored. Records created by a deactivated doctor remain fully visible to other doctors taking over their patients.

### Rationale
Suspending login access and hiding clinical authorship are two separate concerns. Patients whose doctor is deactivated still need their full history visible to whoever picks up their care. This is consistent with the soft-archive principle established in Phase 4.

### Critical data-model constraint

> [!CAUTION]
> **Do not use `SET_NULL` on author/doctor ForeignKeys in clinical models.** The current [`ClinicalNote.author`](file:///d:/Desktop/Backup_V2/medivox-be/clinical/models.py#L98-L100) FK uses `on_delete=models.CASCADE` (which would delete notes if the user is deleted — also wrong). For deactivation flows, the correct approach is:
> - **Never hard-delete a user** — use `membership_status = 'archived'` and `is_active = False` only.
> - **Never null out authorship** — the audit trail must preserve `"authored by Dr. X (deactivated)"` permanently.
> - DPDP provenance: losing authorship on deactivation is a data-integrity / provenance problem. The `reviewed_by` and `recorded_by` fields on `SymptomSummary`, `ClinicalNote`, and `PatientHealthRecord` must all preserve their FK even after the referenced user is deactivated.

### Visibility rule

| Record type | Visible after doctor deactivated? | To whom? |
|---|---|---|
| `ClinicalEncounter` | ✅ Yes | `clinic_admin` (via export), other doctors assigned to patient |
| `ClinicalNote` | ✅ Yes | Other doctors on same encounter |
| `SymptomSummary` | ✅ Yes | Other doctors on same encounter |
| `PatientHealthRecord` | ✅ Yes | Any doctor assigned to that patient |
| `ClinicalAttachment` | ✅ Yes | Any doctor assigned to that patient |

---

## 10. Decisions Log (Phase 0 — All Resolved)

| # | Question | Decision | Date |
|---|---|---|---|
| 1 | Can `clinic_admin` browse clinical records? | **No.** Admin gets a separate, audited export/review-request path only. No ambient read via the normal clinical API. | 2026-08-02 |
| 2 | Can `receptionist` see follow-up due dates without clinical reason? | **Yes.** Due date + patient name only. Clinical reason/notes/outcome hidden. Requires field-level serialization (new pattern — see §4.9). | 2026-08-02 |
| 3 | Enterprise `max_admins` — unlimited or capped? | **Two-number model.** Marketing limit = configurable/unlimited per contract. System hard ceiling = fixed values set by Engineering/Security, not Product. Provisional ceiling: 50 admins / 100 receptionists / 500 doctors. | 2026-08-02 |
| 4 | Is deactivated doctor's data visible to admin? | **Yes, always.** Data is never hidden on deactivation. Authorship must be preserved — no `SET_NULL` on author FKs. See §9. | 2026-08-02 |
| 5 | AI disclaimer — session-dismissible or per-summary? | **Per-summary, never dismissible.** Appears inline on every summary card every time. No session-level dismissal variant permitted. See §4.7 rule 6. | 2026-08-02 |
