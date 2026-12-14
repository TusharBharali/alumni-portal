# Level 2 Data Flow Diagram (Registration & Scoped Verification Pipeline)
## Process 2.0: Alumni Application & Multi-Tier Approval Flow

This Level 2 DFD details the end-to-end lifecycle of an alumni registration request: from public submission and department-level queue segregation, to role-scoped review by Department Sub-Admins or the Super Admin, concluding with automated credential generation upon approval.

---

### Level 2 DFD: Process 2.0 Breakdown

```mermaid
flowchart TD
    %% Styling
    classDef entity fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef process fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#ffffff;
    classDef datastore fill:#172554,stroke:#60a5fa,stroke-width:2px,stroke-dasharray: 5 5,color:#93c5fd;
    classDef decision fill:#312e81,stroke:#a855f7,stroke-width:2px,color:#ffffff;

    %% Entities
    E1["Public Alumni Applicant"]:::entity
    E4["Department Sub-Admin"]:::entity
    E5["Super Admin"]:::entity

    %% Sub-processes of 2.0
    P21(("2.1<br/><b>Application Intake<br/>&amp; Department Binding</b>")):::process
    P22(("2.2<br/><b>Queue Segregation<br/>&amp; Scoping Engine</b>")):::process
    P23(("2.3<br/><b>Dept Sub-Admin<br/>Scoped Review</b>")):::process
    P24(("2.4<br/><b>Super Admin<br/>University-Wide Review</b>")):::process
    P25(("2.5<br/><b>Decision Routing<br/>and Verification</b>")):::process
    P26(("2.6<br/><b>Credential Issuance<br/>&amp; Account Activation</b>")):::process
    P27(("2.7<br/><b>Rejection Handling<br/>&amp; Notice Dispatch</b>")):::process

    %% Data Stores
    D1[("D1: User Accounts &amp; Auth Credentials")]:::datastore
    D2[("D2: Alumni Profiles &amp; Verification Records")]:::datastore
    D4[("D4: Academic Departments Catalog")]:::datastore
    D8[("D8: System Audit &amp; Activity Logs")]:::datastore

    %% Flows
    E1 -- "1. Full Name, Email, Degree, Batch<br/>2. Selected Department ID" --> P21
    D4 -- "Validate Department ID" --> P21
    P21 -- "Create Alumni Record (status: pending)" --> D2

    D2 -- "Read Pending Applications" --> P22
    
    %% Scoped Path for Department Sub-Admin
    E4 -- "Sub-Admin Session (dept_id = D_x)" --> P23
    P22 -- "Filtered Applications (dept_id matches D_x ONLY)" --> P23
    P23 -- "Sub-Admin Decision (Approve / Reject + Reason)" --> P25

    %% Global Path for Super Admin
    E5 -- "Super Admin Session (All Departments)" --> P24
    P22 -- "All Applications (University-Wide)" --> P24
    P24 -- "Super Admin Decision (Override / Global Approve)" --> P25

    %% Decision Branching
    P25 -- "APPROVED" --> P26
    P25 -- "REJECTED" --> P27

    %% Post-Decision Actions: Approval
    P26 -- "Generate Alumni ID &amp; Password" --> D1
    P26 -- "Update Record (status: approved, verifiedBy, verifiedAt)" --> D2
    P26 -- "Log Approval Event" --> D8
    P26 -- "Welcome Notification &amp; Login Credentials" --> E1

    %% Post-Decision Actions: Rejection
    P27 -- "Update Record (status: rejected, reason, timestamp)" --> D2
    P27 -- "Log Rejection Event" --> D8
    P27 -- "Rejection Notice with Academic Guidance" --> E1
```

---

### Process Step Specifications

| Process # | Process Name | Trigger / Input | Operations Performed | Output / Next Step |
| :--- | :--- | :--- | :--- | :--- |
| **2.1** | **Application Intake & Department Binding** | User clicks "Join Network" modal on public portal, fills form, selects department from 32 official TU departments. | Validates required fields (email, roll/registration, degree, graduation year). Associates the application with canonical `departmentId`. Sets initial state to `status = 'pending'`. | Writes new record to **D2** with timestamp and unique tracking ID. |
| **2.2** | **Queue Segregation & Scoping Engine** | Admin loads the Alumni Approval View in the management panel. | Inspects caller's session context: <br/>&bull; If `currentUser.role === 'dept_admin'`: Filters `D2` where `record.departmentId === currentUser.departmentId`.<br/>&bull; If `currentUser.role === 'super_admin'`: Retrieves all pending records across all schools. | Dispatches scoped dataset to Process 2.3 or 2.4. |
| **2.3** | **Dept Sub-Admin Scoped Review** | Department Sub-Admin reviews candidate credentials (degree, batch, graduation verification). | Displays only applicants belonging to the sub-admin's department. Strict security barrier prevents switching or viewing other department applications. | Sub-admin submits `Approve` or `Reject` with optional rationale. |
| **2.4** | **Super Admin University-Wide Review** | Super Admin navigates to the central approval view. | Provides top-level university filter (filter by any of 32 departments or view all). Enables bulk review and administrative override capability. | Super admin submits `Approve` or `Reject`. |
| **2.5** | **Decision Gate** | Evaluation of the administrative decision payload. | Routes application based on binary approval status. | If approved &rarr; Process 2.6.<br/>If rejected &rarr; Process 2.7. |
| **2.6** | **Credential Issuance & Account Activation** | Triggered upon positive approval. | 1. Generates permanent `Alumni ID` (e.g. `ALM-TU-CSE-092`).<br/>2. Generates initial temporary dashboard password.<br/>3. Writes credentials to **D1** (`role: 'alumni'`).<br/>4. Updates status in **D2** to `'approved'` with `verifiedBy` and `verifiedAt`.<br/>5. Records action in audit log **D8**. | Sends credential confirmation to the applicant; unlocks Alumni Dashboard access. |
| **2.7** | **Rejection Handling & Notice Dispatch** | Triggered upon application rejection. | 1. Sets status in **D2** to `'rejected'`.<br/>2. Attaches rejection reason (e.g., "Mismatched graduation year", "Unverified roll number").<br/>3. Records action in audit log **D8**.<br/>4. Does NOT create an account in **D1**. | Dispatches status notice to applicant with instructions to re-apply. |

---

### Scoped Security Invariants
```text
INVARIANT 1 (Department Isolation):
∀ a ∈ AlumniApplications, ∀ s ∈ SubAdmins:
CanReview(s, a) ⇔ (s.role == 'super_admin') ∨ (s.departmentId == a.departmentId)

INVARIANT 2 (Credential Atomicity):
AccountCreated(a) ⇔ (a.status == 'approved') ∧ (∃ u ∈ D1: u.email == a.email ∧ u.role == 'alumni')

INVARIANT 3 (Audit Integrity):
∀ action ∈ {APPROVE, REJECT}:
DecisionLogged(action) ⇒ (∃ l ∈ D8: l.actorId == currentAdmin.id ∧ l.targetAlumniId == a.id)
```

