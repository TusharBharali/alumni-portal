# Tezpur University Alumni & Student Platform
## Data Flow Diagrams (DFD) & Project Flow Documentation

Welcome to the architectural specifications and Data Flow Diagrams (DFDs) repository for the **Tezpur University Alumni & Student Platform**.

This documentation details the complete multi-tier pipeline: from public alumni registration and scoped departmental verification, to Super Admin governance, alumni content contribution, and exclusive department-filtered student access.

---

### Documentation Index

| File | Level / Topic | Description |
| :--- | :--- | :--- |
| **[01_DFD_LEVEL_0_CONTEXT.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/01_DFD_LEVEL_0_CONTEXT.md)** | **Level 0 (Context Diagram)** | System boundary, 5 external entities (Public Guest, Alumni, Student, Dept Sub-Admin, Super Admin), and primary data exchanges. |
| **[02_DFD_LEVEL_1_SYSTEM_OVERVIEW.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/02_DFD_LEVEL_1_SYSTEM_OVERVIEW.md)** | **Level 1 (System Overview)** | Decomposition into 6 core subsystems (Authentication, Verification, Governance, Alumni Portal, Student Portal, Public Site) and 8 Data Stores (D1 to D8). |
| **[03_DFD_LEVEL_2_REGISTRATION_AND_VERIFICATION.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/03_DFD_LEVEL_2_REGISTRATION_AND_VERIFICATION.md)** | **Level 2 (Process 2.0)** | Detailed flow of alumni intake, department queue partitioning, scoped Sub-Admin review, Super Admin override, and credential issuance. |
| **[04_DFD_LEVEL_2_SUBADMIN_AND_DEPARTMENT_MANAGEMENT.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/04_DFD_LEVEL_2_SUBADMIN_AND_DEPARTMENT_MANAGEMENT.md)** | **Level 2 (Process 3.0)** | Super Admin provisioning of Sub-Admins using the official 32 Tezpur University departments (`tezu.ernet.in`), password changes, and department content management. |
| **[05_DFD_LEVEL_2_ALUMNI_CONTRIBUTION_AND_STUDENT_FLOW.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/05_DFD_LEVEL_2_ALUMNI_CONTRIBUTION_AND_STUDENT_FLOW.md)** | **Level 2 (Processes 4.0 & 5.0)** | Alumni job referrals and event posting; Student default department filtering, fixed right-aligned filter navigation, and event RSVPs. |
| **[06_PROJECT_FLOW_DOCUMENTATION.md](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/06_PROJECT_FLOW_DOCUMENTATION.md)** | **Master Architecture & Flow** | Complete technical guide: Tech stack, user journeys, security invariants, data dictionary (TypeScript schemas), route table, and UI design rules. |
| **[visual_dfd_viewer.html](file:///Users/tusharbharali/Documents/TU%20CSE%20ALUMINI/dfd/visual_dfd_viewer.html)** | **Interactive Visual Viewer** | Standalone HTML application embedding interactive Mermaid.js diagrams with zoom/pan, tabbed navigation, and styled cards. |

---

### Core Pipeline Highlights

```
[Public Visitor] ──(Join Network Form)──> [Pending Queue (D2)]
                                                  │
                                      ┌───────────┴───────────┐
                                      ▼                       ▼
                         [Dept Sub-Admin Review]    [Super Admin Review]
                         (Dept-Scoped ONLY)         (University-Wide)
                                      │                       │
                                      └───────────┬───────────┘
                                                  ▼
                                      [Credential Generation (D1)]
                                                  │
                                                  ▼
                                      [Alumni Dashboard (/alumni)]
                                                  │
                                      ┌───────────┴───────────┐
                                      ▼                       ▼
                              (Post Job Referrals)    (Propose Events)
                                      │                       │
                                      └───────────┬───────────┘
                                                  ▼
                                      [Department-Tagged Storage]
                                                  │
                                                  ▼
                                      [Student Portal (/student)]
                                      • Default: Student's Department
                                      • Filter: Fixed Right Selector
                                      • RSVP & Job Applications
```

---

### Key Architectural Invariants

1. **Role Switcher Disabled**: Users cannot toggle roles on the client side. A department sub-admin is locked to their designated department.
2. **Fixed Navigation & Icon-Free Sidebar**: The admin sidebar has fixed positioning without scrolling desync and uses clean typographic styling without clutter.
3. **Student Exclusive Features**: The public website completely omits the events page and jobs board. Navigating to `/events` redirects immediately to `/student/events`.
4. **Non-Dancing Department Filters**: Both the student events and jobs views feature right-aligned, fixed-width filter bars that prevent buttons from shifting or bouncing when toggling departments.
5. **Rectangular Geometry**: Zero border-radius (`border-radius: 0`) enforced across buttons, cards, tags, and form controls site-wide.

