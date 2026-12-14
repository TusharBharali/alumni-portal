# Level 0 Data Flow Diagram (Context Diagram)
## Tezpur University Alumni & Student Platform

The Context Diagram defines the outermost boundary of the system, illustrating how external entities interact with the centralized Tezpur University Alumni & Student Platform through incoming requests and outgoing data flows.

---

### Context Diagram (Level 0 DFD)

```mermaid
flowchart TD
    %% Styling
    classDef entity fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef system fill:#0f172a,stroke:#60a5fa,stroke-width:3px,color:#ffffff;

    %% External Entities
    E1["Public Visitor / Applicant"]:::entity
    E2["Verified Alumni"]:::entity
    E3["Enrolled Student"]:::entity
    E4["Department Sub-Admin"]:::entity
    E5["Super Admin"]:::entity

    %% Central System Process
    SYS(("0.0<br/><b>Tezpur University Alumni<br/>&amp; Student Platform</b><br/>(Core Pipeline)")):::system

    %% Data Flows: Public Visitor
    E1 -- "1. View Public Content (Home, About, Stories)<br/>2. Submit Alumni Registration (Dept, Batch, Details)" --> SYS
    SYS -- "1. Public Community Pages & Alumni Stories<br/>2. Application Receipt Confirmation" --> E1

    %% Data Flows: Verified Alumni
    E2 -- "1. Login Credentials (Alumni ID, Password)<br/>2. Submit Alumni Stories & Career Posts<br/>3. Post Job Referrals & Internships<br/>4. Propose Alumni Events & Mentoring" --> SYS
    SYS -- "1. Alumni Dashboard & Analytics Feed<br/>2. Post/Job Publishing Status<br/>3. Profile & Password Update Confirmations" --> E2

    %% Data Flows: Enrolled Student
    E3 -- "1. Student Login (Roll No / Email, Password)<br/>2. Request Department-Specific Events & Jobs<br/>3. Toggle Department Scope (My Dept / All Depts)<br/>4. Submit Event RSVP & Apply for Jobs" --> SYS
    SYS -- "1. Personalized Student Portal (Replica UI)<br/>2. Department-Filtered Events & Workshop Calendar<br/>3. Alumni Job Openings & Referral Links<br/>4. RSVP Confirmation & Student Profile" --> E3

    %% Data Flows: Department Sub-Admin
    E4 -- "1. Sub-Admin Login (Dept Admin Credentials)<br/>2. Review Dept-Scoped Alumni Applications<br/>3. Submit Approve / Reject Decisions<br/>4. Publish/Remove Dept Events, Notices & Posts<br/>5. Change Account Password" --> SYS
    SYS -- "1. Scoped Department Admin Dashboard<br/>2. Department-Specific Pending Verification Queue<br/>3. Department Analytics & Content Management<br/>4. Credential Generation for Approved Alumni" --> E4

    %% Data Flows: Super Admin
    E5 -- "1. Super Admin Master Login<br/>2. Create & Assign Dept Sub-Admins (32 TU Depts)<br/>3. University-Wide Alumni Approval / Override<br/>4. Global Content & Event Moderation<br/>5. Audit Logs Inspection & Role Governance" --> SYS
    SYS -- "1. Super Admin Central Command Dashboard<br/>2. University-Wide Department Metrics & Sub-Admin Roster<br/>3. Master Alumni Verification Pipeline<br/>4. System Audit Trail & Security Logs" --> E5
```

---

### External Entities Description

| Entity ID | Entity Name | Description | Key Inputs to System | Key Outputs from System |
| :--- | :--- | :--- | :--- | :--- |
| **E1** | **Public Visitor / Applicant** | Prospective alumni, prospective students, and general community exploring public achievements. | Public browse requests, Alumni registration applications with academic department tags. | Public home page, About page, Alumni story showcases, application acknowledgement. |
| **E2** | **Verified Alumni** | Graduated students verified and approved by department sub-admins or super admin. | Alumni ID/password login, story submissions, job opportunity postings, event proposals, mentoring availability. | Alumni dashboard, engagement metrics, publication status, profile management. |
| **E3** | **Enrolled Student** | Current Tezpur University students authenticated by roll number or university credentials. | Student login, department filter selections, event RSVPs, job referral inquiries, profile updates. | Student-exclusive portal, department-filtered events, alumni job opportunities, RSVP confirmations. |
| **E4** | **Department Sub-Admin** | Departmental authority assigned by the Super Admin to govern a specific TU department. | Dept admin credentials, approval/rejection decisions on department alumni, department notices/events. | Department-scoped pending verification queue, department content manager, generated alumni credentials. |
| **E5** | **Super Admin** | University central administrator with unrestricted university-wide oversight. | Super admin credentials, sub-admin creation inputs (TU department selection), university-wide overrides, audit queries. | University-wide dashboard, sub-admin management controls, global alumni queues, complete audit logs. |

---

### System Boundary Guarantees
1. **Public Site Isolation**: Public visitors have zero access to student events or alumni job boards. Attempts to access `/events` are automatically redirected to the student portal.
2. **Department Scoping**: A Department Sub-Admin associated with a specific department (e.g., Computer Science & Engineering) can never view, approve, or alter alumni records belonging to another department (e.g., Chemical Sciences).
3. **Student Exclusivity**: Only enrolled, authenticated students can view upcoming events, technical workshops, alumni campus visits, and career openings.

