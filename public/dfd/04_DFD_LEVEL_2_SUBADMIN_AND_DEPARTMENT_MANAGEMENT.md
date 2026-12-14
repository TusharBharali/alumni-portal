# Level 2 Data Flow Diagram (Department & Sub-Admin Governance)
## Process 3.0: Sub-Admin Creation, Department Scoping & Content Governance

This Level 2 DFD details how the Super Admin creates and assigns departmental Sub-Admins utilizing Tezpur University's 32-department academic catalog, enforces scoped permission boundaries, manages department-oriented content, and handles account security.

---

### Level 2 DFD: Process 3.0 Breakdown

```mermaid
flowchart TD
    %% Styling
    classDef entity fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef process fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#ffffff;
    classDef datastore fill:#172554,stroke:#60a5fa,stroke-width:2px,stroke-dasharray: 5 5,color:#93c5fd;
    classDef decision fill:#312e81,stroke:#a855f7,stroke-width:2px,color:#ffffff;

    %% Entities
    E5["Super Admin"]:::entity
    E4["Department Sub-Admin"]:::entity

    %% Sub-processes of 3.0
    P31(("3.1<br/><b>Department Catalog<br/>Query &amp; Validation</b>")):::process
    P32(("3.2<br/><b>Sub-Admin Intake<br/>&amp; Conflict Check</b>")):::process
    P33(("3.3<br/><b>Role Binding &amp;<br/>Credential Creation</b>")):::process
    P34(("3.4<br/><b>Department Content<br/>Manager (Events/Posts)</b>")):::process
    P35(("3.5<br/><b>Password Management<br/>&amp; Security Guard</b>")):::process

    %% Data Stores
    D1[("D1: User Accounts &amp; Auth Credentials")]:::datastore
    D4[("D4: Academic Departments Catalog (32 Depts)")]:::datastore
    D5[("D5: Department Events &amp; Notices Datastore")]:::datastore
    D7[("D7: Community Stories &amp; Articles Datastore")]:::datastore
    D8[("D8: System Audit &amp; Activity Logs")]:::datastore

    %% Flows: Sub-Admin Provisioning
    P31 <--> D4
    P31 -- "Catalog of 32 TU Departments (SOE, SOS, SHSS, SOMS)" --> E5
    E5 -- "Create Sub-Admin Request (Name, Email, Dept ID, Password)" --> P32
    P32 <--> D1
    P32 -- "Check Email Uniqueness &amp; Dept Conflict" --> P32
    P32 -- "Validated Provisioning Data" --> P33
    P33 -- "Write User Account (role='dept_admin', deptId, deptName)" --> D1
    P33 -- "Log Sub-Admin Created Event" --> D8
    P33 -- "Sub-Admin Created Confirmation" --> E5

    %% Flows: Content Management
    E4 -- "Create/Delete Dept Event (Title, Date, Details)" --> P34
    E5 -- "University-Wide Event / Announcement Action" --> P34
    P34 -- "Store Department-Tagged Event" --> D5
    E4 -- "Create/Delete Dept News / Story Post" --> P34
    P34 -- "Store Department-Tagged Story" --> D7
    P34 -- "Log Content Modification" --> D8
    P34 -- "Updated Content Feed" --> E4

    %% Flows: Password Change
    E4 -- "Change Password (Current Pass, New Pass)" --> P35
    E5 -- "Change Password (Current Pass, New Pass)" --> P35
    P35 <--> D1
    P35 -- "Verify Current Password &amp; Write Hash" --> D1
    P35 -- "Log Password Change Event" --> D8
    P35 -- "Success Notification" --> E4
    P35 -- "Success Notification" --> E5
```

---

### Tezpur University Academic Department Hierarchy (D4)

The platform incorporates the complete academic directory from Tezpur University (`tezu.ernet.in`):

```text
Tezpur University (Central University)
├── School of Engineering (SOE)
│   ├── Computer Science and Engineering (CSE)
│   ├── Electronics and Communication Engineering (ECE)
│   ├── Mechanical Engineering (ME)
│   ├── Civil Engineering (CE)
│   ├── Electrical Engineering (EE)
│   ├── Energy
│   ├── Food Engineering and Technology (FET)
│   └── Design
├── School of Sciences (SOS)
│   ├── Mathematical Sciences
│   ├── Physical Sciences
│   ├── Chemical Sciences
│   ├── Molecular Biology and Biotechnology (MBBT)
│   └── Environmental Science
├── School of Humanities and Social Sciences (SHSS)
│   ├── English
│   ├── Hindi
│   ├── Assamese
│   ├── Linguistics and Language Technology
│   ├── Mass Communication and Journalism (MCJ)
│   ├── Sociology
│   ├── Social Work
│   ├── Education
│   └── Cultural Studies
└── School of Management Sciences (SOMS)
    ├── Business Administration
    └── Commerce
```

---

### Process Step Specifications

| Process # | Process Name | Authorization | Operations Performed | Output / Side-Effects |
| :--- | :--- | :--- | :--- | :--- |
| **3.1** | **Department Catalog Query** | Any Admin | Queries datastore **D4** for the canonical list of schools, departments, codes, and degree programs. | Delivers structured department options for UI selection dropdowns. |
| **3.2** | **Sub-Admin Intake & Conflict Check** | Super Admin ONLY | Validates that: <br/>1. Sub-Admin email is unique across all user accounts in **D1**.<br/>2. Department ID corresponds to a valid TU department in **D4**.<br/>3. Password conforms to complexity requirements. | Emits validated payload or rejection warning. |
| **3.3** | **Role Binding & Credential Creation** | Super Admin ONLY | Generates a new administrative identity bound strictly to `role: 'dept_admin'` and `departmentId`. Prohibits role-switching flags. | Stores new record in **D1**; appends creation record to audit log **D8**. |
| **3.4** | **Department Content Manager** | Dept Sub-Admin (own dept) / Super Admin (all) | Department Sub-Admins publish, edit, or delete events, workshops, announcements, and posts. Auto-injects `departmentId` and `departmentName` into all published content. | Writes directly to **D5** (events/notices) and **D7** (stories); records audit trail in **D8**. |
| **3.5** | **Password Management & Security** | Authenticated User | Validates current password against stored hash in **D1**. Requires confirmation of new password. Updates password atomically without session loss. | Updates record in **D1**; records security audit entry in **D8**. |

---

### Sub-Admin Isolation Architecture

1. **Non-Overlapping Authority**: A sub-admin assigned to `dept-ece` cannot publish events or notices under `dept-cse`.
2. **Fixed Navigation Bar**: The sub-admin management sidebar has fixed positioning (`position: sticky`), zero scrolling sync issues with content pages, and completely omits unprofessional icons in favor of clear typography.
3. **No Role Switcher**: Neither Super Admin nor Sub-Admins have access to a client-side role switching toggle. Role elevation or modification is strictly mediated via administrative re-authentication.

