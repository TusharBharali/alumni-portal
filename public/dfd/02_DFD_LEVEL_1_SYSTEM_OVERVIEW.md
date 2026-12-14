# Level 1 Data Flow Diagram (System Overview)
## Tezpur University Alumni & Student Platform

The Level 1 DFD decomposes the core platform into its six major functional subsystem processes, showing the data stores involved and the flow of data across system components.

---

### System Overview Diagram (Level 1 DFD)

```mermaid
flowchart TD
    %% Styling
    classDef entity fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef process fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#ffffff;
    classDef datastore fill:#172554,stroke:#60a5fa,stroke-width:2px,stroke-dasharray: 5 5,color:#93c5fd;

    %% External Entities
    E1["Public Visitor / Applicant"]:::entity
    E2["Verified Alumni"]:::entity
    E3["Enrolled Student"]:::entity
    E4["Department Sub-Admin"]:::entity
    E5["Super Admin"]:::entity

    %% Processes
    P1(("1.0<br/><b>Authentication &amp;<br/>Role-Based Access</b>")):::process
    P2(("2.0<br/><b>Registration &amp;<br/>Scoped Verification</b>")):::process
    P3(("3.0<br/><b>Department &amp;<br/>Sub-Admin Governance</b>")):::process
    P4(("4.0<br/><b>Alumni Portal &amp;<br/>Contribution Services</b>")):::process
    P5(("5.0<br/><b>Student Exclusive<br/>Experience Engine</b>")):::process
    P6(("6.0<br/><b>Public Community<br/>Exploration</b>")):::process

    %% Data Stores
    D1[("D1: User Accounts &amp; Auth Credentials")]:::datastore
    D2[("D2: Alumni Profiles &amp; Verification Queue")]:::datastore
    D3[("D3: Student Profiles &amp; Enrollment Records")]:::datastore
    D4[("D4: Academic Departments Catalog (32 TU Depts)")]:::datastore
    D5[("D5: Department Events &amp; Notices Datastore")]:::datastore
    D6[("D6: Job Opportunities &amp; Referrals Datastore")]:::datastore
    D7[("D7: Community Stories &amp; Articles Datastore")]:::datastore
    D8[("D8: System Audit &amp; Activity Logs")]:::datastore

    %% Flows: Authentication (P1)
    E2 -- "Alumni Credentials" --> P1
    E3 -- "Student Credentials" --> P1
    E4 -- "Sub-Admin Credentials" --> P1
    E5 -- "Super Admin Credentials" --> P1
    P1 <--> D1
    P1 -- "Authenticated Alumni Session" --> P4
    P1 -- "Authenticated Student Context (with Dept ID)" --> P5
    P1 -- "Scoped Dept Admin Session (with Dept ID)" --> P2
    P1 -- "Super Admin Session" --> P3
    P1 -- "Auth Audit Event" --> D8

    %% Flows: Registration & Verification (P2)
    E1 -- "Alumni Application (Dept Tag, Batch, Bio)" --> P2
    P2 --> D2
    D4 -- "Valid Departments List" --> P2
    P2 -- "Fetch Scoped Dept Pending Queue" --> E4
    E4 -- "Approve / Reject Action" --> P2
    P2 -- "Fetch University-Wide Queue" --> E5
    E5 -- "Super Admin Override / Global Action" --> P2
    P2 -- "Generate Alumni Account" --> D1
    P2 -- "Update Verification Status (Approved/Rejected)" --> D2
    P2 -- "Log Approval Decision" --> D8

    %% Flows: Department & Sub-Admin Governance (P3)
    E5 -- "Create Sub-Admin (Name, Dept, Credentials)" --> P3
    P3 <--> D4
    P3 -- "Store Sub-Admin Account (role: dept_admin)" --> D1
    P3 -- "Log Governance Action" --> D8
    E4 -- "Change Password" --> P3
    E5 -- "Change Password" --> P3
    P3 -- "Update Password" --> D1

    %% Flows: Alumni Contribution Services (P4)
    P4 -- "Read Alumni Profile" --> D2
    E2 -- "Submit Career Story" --> P4
    P4 -- "Publish Story" --> D7
    E2 -- "Post Job / Internship (Dept Tag, Role, Requirements)" --> P4
    P4 -- "Store Job Opportunity" --> D6
    E2 -- "Propose Alumni Event / Workshop" --> P4
    P4 -- "Store Event Proposal" --> D5
    P4 -- "Log Alumni Activity" --> D8

    %% Flows: Student Exclusive Experience (P5)
    D3 -- "Read Student Academic Record" --> P5
    P5 <--> D5
    P5 <--> D6
    P5 <--> D4
    E3 -- "View Events (Default My Dept / Select All)" --> P5
    E3 -- "View Jobs (Default My Dept / Filter)" --> P5
    E3 -- "Submit Event RSVP" --> P5
    P5 -- "Store Student RSVP" --> D5
    P5 -- "Log Student Interaction" --> D8

    %% Flows: Public Community Exploration (P6)
    E1 -- "Browse Home, About, Stories" --> P6
    P6 <--> D7
    P6 <--> D4
    P6 -- "Public Story Snippets" --> E1
    P6 -- "Academic Programs Information" --> E1
```

---

### Data Stores Catalog

| Store ID | Name | Description | Key Attributes / Fields |
| :--- | :--- | :--- | :--- |
| **D1** | **User Accounts & Auth Credentials** | Centralized credential repository supporting multi-persona logins (`super_admin`, `dept_admin`, `alumni`, `student`). | `id`, `name`, `email`, `passwordHash`, `role`, `departmentId`, `status`, `lastLogin` |
| **D2** | **Alumni Profiles & Verification Queue** | Repository of alumni applicants and approved alumni profiles with academic history. | `id`, `fullName`, `email`, `departmentId`, `departmentName`, `degree`, `batch`, `currentRole`, `company`, `status (pending/approved/rejected)`, `rejectionReason`, `verifiedAt`, `verifiedBy` |
| **D3** | **Student Profiles & Enrollment Records** | Records of current university students enrolled across departments. | `id`, `fullName`, `rollNumber`, `email`, `departmentId`, `departmentName`, `programme`, `currentSemester`, `batch`, `status` |
| **D4** | **Academic Departments Catalog** | Canonical list of 32 Tezpur University departments across 4 Schools. | `id`, `name`, `code`, `schoolId`, `schoolName`, `degreesOffered[]` |
| **D5** | **Department Events & Notices Datastore** | Events, seminars, reunions, and departmental notices tagged by department. | `id`, `departmentId`, `departmentName`, `title`, `category`, `dateBadge`, `time`, `location`, `description`, `rsvps[]` |
| **D6** | **Job Opportunities & Referrals Datastore** | Job postings, internships, and referrals submitted by verified alumni. | `id`, `departmentId`, `departmentName`, `postedByAlumniId`, `title`, `company`, `location`, `jobType`, `experienceLevel`, `applyUrl` |
| **D7** | **Community Stories & Articles Datastore** | Inspirational career journeys, testimonials, and department news articles. | `id`, `departmentId`, `departmentName`, `authorName`, `batch`, `designation`, `quote`, `fullStory`, `imageUrl` |
| **D8** | **System Audit & Activity Logs** | Immutable chronological record of administrative actions, approvals, and security events. | `id`, `timestamp`, `actorId`, `actorName`, `actorRole`, `departmentId`, `actionType`, `targetEntity`, `details` |

---

### Subsystem Interconnection Matrix

| Subsystem Process | Interacting Entities | Accessed Data Stores | Functional Scope |
| :--- | :--- | :--- | :--- |
| **1.0 Authentication & RBAC** | E2, E3, E4, E5 | D1, D8 | Validates credentials, sets session context, enforces permissions, and records auth audit trail. |
| **2.0 Registration & Verification** | E1, E4, E5 | D1, D2, D4, D8 | Captures alumni applications, partitions queues by department, executes scoped approvals, and issues credentials. |
| **3.0 Department & Sub-Admin Governance** | E4, E5 | D1, D4, D8 | Governs Tezpur University department mappings, provisions department sub-admins, and enforces password policies. |
| **4.0 Alumni Portal & Contribution** | E2 | D2, D5, D6, D7, D8 | Allows verified alumni to share career stories, post jobs/referrals, propose events, and manage their profiles. |
| **5.0 Student Exclusive Experience** | E3 | D3, D4, D5, D6, D8 | Delivers department-filtered events, alumni job board, fixed filter navigation, and event RSVP workflows. |
| **6.0 Public Community Exploration** | E1 | D4, D7 | Provides public portal access (Home, About Us, Stories), academic information, and registration modals. |

