# Tezpur University Alumni & Student Platform
## Comprehensive Architecture & Project Flow Documentation

---

### 1. Executive Summary

The **Tezpur University Alumni & Student Platform** is a multi-tier, role-governed web application designed to connect over 30 years of university graduates with current enrolled students, academic faculty, and departmental administrations.

Unlike generic university portals, this platform enforces **strict academic department scoping**:
- **Super Admin** exercises university-wide governance and provisions departmental administrators based on the official Tezpur University catalog (`tezu.ernet.in`).
- **Department Sub-Admins** are strictly confined to their designated department, approving only alumni from their specific academic domain and curating department-focused events and announcements.
- **Verified Alumni** gain access to an authenticated dashboard where they can submit career reflections, post job opportunities/referrals, propose webinars/reunions, and mentor younger scholars.
- **Enrolled Students** enjoy an exclusive, replica portal where event schedules and career openings default automatically to their department, while offering instant multi-department exploration through stabilized, non-dancing filters.
- **Public Visitors** experience a clean public showcase (Home, About Us, Alumni Stories) with zero access to student-exclusive features, and can submit alumni verification applications.

---

### 2. Technology Stack & Design System

| Layer | Technologies / Libraries | Architectural Role |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18** + **TypeScript (strict)** | Component-driven UI, type-safe state and payload validation. |
| **Build & Tooling** | **Vite 6** + **PostCSS** | High-performance bundling, Hot Module Replacement (HMR). |
| **Routing** | **React Router v6** | Browser history, deep linking, portal route isolation (`/student/*`, `/admin/*`, `/alumni/*`). |
| **Styling & Theme** | **Tailwind CSS** + **Custom CSS** (`index.css`) | Custom dark theme (`#050505`, `#030303`, `#06090e`), TU Blue accents (`#347fe5`). |
| **Typography** | **Cormorant Garamond** (display/serif) + **DM Sans** (body) | Elegant academic publication aesthetic. |
| **Geometry** | **Strict Rectangular Architecture** (`border-radius: 0`) | Sharp modern buttons, cards, tags, and search bars as requested by user specifications. |
| **State & Persistence** | **React Context API** + **LocalStorage** | Reactive multi-store architecture with persistent sessions across page reloads. |

---

### 3. Comprehensive End-to-End User Journeys

#### 3.1 Super Admin Journey (Master Governance)
```mermaid
sequenceDiagram
    autonumber
    actor SA as Super Admin
    participant UI as Admin Dashboard
    participant Store as AdminStore
    participant D1 as D1: User Auth Store
    participant D4 as D4: TU Depts Catalog

    SA->>UI: Logs in with Super Admin Master Credentials
    UI->>Store: authenticate(superAdminCredentials)
    Store->>D1: Validate credentials (role == 'super_admin')
    D1-->>Store: Session Granted
    Store-->>UI: Load SuperAdminDashboard.tsx

    SA->>UI: Navigates to "Sub-Admin Management"
    UI->>Store: getDepartments()
    Store->>D4: Fetch 32 TU Departments (SOE, SOS, SHSS, SOMS)
    D4-->>UI: Populate Department Selection Dropdown

    SA->>UI: Submits Form (Name, Email, Dept ID: 'dept-cse', Password)
    UI->>Store: createSubAdmin(input)
    Store->>D1: Create user with role: 'dept_admin', departmentId: 'dept-cse'
    Store-->>UI: Confirmation Alert & Sub-Admin Roster Updated

    SA->>UI: Navigates to "Alumni Approvals"
    UI->>Store: getAlumni(all)
    Store-->>UI: Render University-Wide Queue with School/Dept Filters
    SA->>UI: Clicks "Approve" on pending applicant
    Store-->>D1: Issue Alumni ID & Credentials
```

#### 3.2 Department Sub-Admin Journey (Scoped Management)
```mermaid
sequenceDiagram
    autonumber
    actor DA as Dept Sub-Admin (e.g. CSE)
    participant UI as Sub-Admin Panel
    participant Store as AdminStore
    participant D2 as D2: Alumni Queue
    participant D5 as D5: Events Store

    DA->>UI: Logs in with Sub-Admin Credentials
    UI->>Store: authenticate(credentials)
    Store-->>UI: Role: 'dept_admin', departmentId: 'dept-cse'
    Note over UI: Sidebar renders without icons, fixed sticky, no role switcher

    DA->>UI: Navigates to "Alumni Approvals"
    UI->>Store: getScopedAlumni('dept-cse')
    Store->>D2: Filter WHERE departmentId == 'dept-cse'
    D2-->>UI: Returns only Computer Science & Engineering applicants
    Note over DA,UI: Cannot view or approve applicants from any other department!

    DA->>UI: Clicks "Approve" on applicant
    Store->>D2: Update status to 'approved', verifiedBy: DA.name
    Store-->>UI: Display success badge & generated Alumni ID

    DA->>UI: Navigates to "Department Content"
    DA->>UI: Publishes new technical seminar event
    UI->>Store: createEvent(eventDetails, departmentId: 'dept-cse')
    Store->>D5: Insert event tagged with 'dept-cse'
```

#### 3.3 Alumni Applicant & Verified Alumnus Journey
```mermaid
sequenceDiagram
    autonumber
    actor A as Alumni
    participant Pub as Public Portal
    participant Modal as JoinModal
    participant SubAdmin as Dept Sub-Admin
    participant Dash as Alumni Dashboard
    participant D6 as D6: Jobs Store

    A->>Pub: Visits public homepage & clicks "Join Network"
    Pub->>Modal: Open registration modal
    A->>Modal: Enters name, degree, batch, selects department & submits
    Modal-->>A: Shows receipt: "Application Submitted for Department Review"

    Note over SubAdmin: Dept Sub-Admin reviews and approves application
    SubAdmin-->>A: Receives Alumni ID & Temporary Password

    A->>Dash: Logs in at /alumni/login
    Dash-->>A: Loads Alumni Overview Feed & Stats
    A->>Dash: Navigates to "Post a Job"
    A->>Dash: Fills job title, company, referral link, selects target dept
    Dash->>D6: Save job with alumni attribution & department tag
    Dash-->>A: Job live confirmation
```

#### 3.4 Enrolled Student Journey (Exclusive Experience)
```mermaid
sequenceDiagram
    autonumber
    actor S as Enrolled Student
    participant Portal as Student Portal (/student)
    participant Events as StudentEventsPage
    participant Jobs as StudentJobsPage
    participant Store as StudentStore

    S->>Portal: Logs in at /student/login (Roll No: 23CS01, Dept: dept-cse)
    Portal-->>S: Opens Student Portal (Identical aesthetic to public site)
    Note over S,Portal: Student Navbar shows name only; hover dropdown for Profile/Password/Signout

    S->>Events: Clicks "Events" (/student/events)
    Events->>Store: getEventsForStudent(defaultDept: 'dept-cse')
    Store-->>Events: Returns CSE-focused events calendar by default
    Note over Events: Filter bar on right: [My Department: CSE] [All Departments] [Select Dept v]

    S->>Events: Clicks "RSVP FOR EVENT"
    Events->>Store: rsvpEvent(eventId, studentId)
    Events-->>S: Button updates to "Registered • [X] Cancel RSVP"

    S->>Jobs: Clicks "Jobs" (/student/jobs)
    Jobs->>Store: getJobsForStudent(defaultDept: 'dept-cse')
    Store-->>Jobs: Displays CSE alumni job openings and referrals
    S->>Jobs: Toggles to "All Departments" via fixed right filter
    Jobs-->>S: Instantly updates grid without layout shifts or dancing buttons
```

---

### 4. Data Scoping & Security Rules

#### 4.1 Department Isolation Model
Departmental sub-admins are assigned a permanent `departmentId` upon creation by the Super Admin. The frontend store enforcement operates on the following mathematical logic:

```typescript
// Strict Scoped Alumni Query
export const getScopedAlumniList = (
  allAlumni: AlumniRecord[],
  currentAdmin: AdminUser
): AlumniRecord[] => {
  if (currentAdmin.role === 'super_admin') {
    return allAlumni; // Super admin has global visibility
  }
  
  // Department Sub-Admin: strictly partitioned
  return allAlumni.filter(
    (record) => record.departmentId === currentAdmin.departmentId
  );
};
```

#### 4.2 Why Role-Switching is Completely Disabled
In earlier iterations, a role-switcher dropdown permitted users to toggle between `super_admin` and `dept_admin` on the client side. Per strict administrative requirements:
- The role switcher was **permanently excised**.
- Role assignment is immutable in the current session.
- Sub-Admins cannot elevate themselves to Super Admin or inspect other departments.
- A dedicated **Change Password View** is provided to every sub-admin to maintain cryptographic account hygiene without altering administrative roles.

#### 4.3 Student Department Defaulting Logic
When an enrolled student loads either the Events or Jobs portal:
```typescript
// Default Filter Initialization in Student Views
const initialDept = currentStudent?.departmentId || 'dept-cse';
const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>(initialDept);

// Fixed Alignment Guarantee
// The filter box is permanently anchored to the right:
<div className="flex items-center gap-2 ml-auto flex-shrink-0">
  <button onClick={() => setSelectedDeptFilter(studentDept)}>My Department</button>
  <button onClick={() => setSelectedDeptFilter('all')}>All Departments</button>
  <select onChange={(e) => setSelectedDeptFilter(e.target.value)}>...</select>
</div>
```

---

### 5. Data Store Schemas (TypeScript Definitions)

#### 5.1 Admin & Sub-Admin Accounts
```typescript
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'dept_admin';
  departmentId?: string;       // e.g. 'dept-cse' (mandatory for dept_admin)
  departmentName?: string;     // e.g. 'Computer Science and Engineering'
  passwordHash?: string;
  createdAt: string;
  lastLogin?: string;
  status: 'active' | 'inactive';
}
```

#### 5.2 Alumni Record & Verification Status
```typescript
export interface AlumniRecord {
  id: string;
  fullName: string;
  email: string;
  departmentId: string;
  departmentName: string;
  degree: string;              // e.g. 'B.Tech in CSE'
  batch: string;               // e.g. '2016 to 2020'
  currentRole: string;         // e.g. 'Senior Software Architect'
  company: string;             // e.g. 'Google / Bangalore'
  city: string;
  country: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  phone?: string;
  linkedin?: string;
  bio?: string;
}
```

#### 5.3 Enrolled Student Record
```typescript
export interface StudentRecord {
  id: string;
  fullName: string;
  rollNumber: string;          // e.g. 'CSB21045'
  email: string;
  departmentId: string;
  departmentName: string;
  programme: string;           // e.g. 'B.Tech CSE'
  currentSemester: number | string;
  batch: string;               // e.g. '2021 to 2025'
  status: 'enrolled' | 'graduated' | 'suspended';
  registeredAt: string;
}
```

#### 5.4 Department-Tagged Events & Jobs
```typescript
export interface DepartmentEvent {
  id: string;
  departmentId?: string;       // Omitted = university-wide event
  departmentName?: string;
  title: string;
  category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
  categoryLabel: string;
  dateBadge: string;           // e.g. 'DEC 19, 2026'
  time: string;
  location: string;
  description: string;
  buttonLabel: string;
  isUniversityWide?: boolean;
}

export interface AlumniJob {
  id: string;
  departmentId?: string;
  departmentName?: string;
  postedByAlumniId: string;
  postedByAlumniName: string;
  title: string;
  company: string;
  location: string;
  jobType: 'Full-time' | 'Internship' | 'Contract' | 'Remote';
  experienceLevel: string;
  description: string;
  requirements: string;
  applyUrlOrEmail: string;
  postedAt: string;
}
```

---

### 6. File Structure & Route Mapping Blueprint

```text
TU CSE ALUMINI/
├── dfd/                                      <-- DFDs & ARCHITECTURAL DOCUMENTATION
│   ├── README.md                             <-- Master DFD index & legend
│   ├── 01_DFD_LEVEL_0_CONTEXT.md             <-- Context Diagram (Level 0)
│   ├── 02_DFD_LEVEL_1_SYSTEM_OVERVIEW.md     <-- System Overview (Level 1)
│   ├── 03_DFD_LEVEL_2_REGISTRATION_AND_VERIFICATION.md <-- Process 2.0 Detail
│   ├── 04_DFD_LEVEL_2_SUBADMIN_AND_DEPARTMENT_MANAGEMENT.md <-- Process 3.0 Detail
│   ├── 05_DFD_LEVEL_2_ALUMNI_CONTRIBUTION_AND_STUDENT_FLOW.md <-- Processes 4.0 & 5.0
│   ├── 06_PROJECT_FLOW_DOCUMENTATION.md      <-- This master documentation file
│   └── visual_dfd_viewer.html                <-- Interactive HTML/Mermaid Viewer
│
└── tu-alumni-react/                          <-- REACT BASE FOLDER
    ├── src/
    │   ├── admin/                            <-- ISOLATED ADMIN SUBSYSTEM
    │   │   ├── AdminApp.tsx                  <-- Admin Router & Master Layout
    │   │   ├── adminStore.tsx                <-- RBAC Context & LocalStorage Store
    │   │   ├── departmentsData.ts            <-- 32 TU Departments (SOE, SOS, SHSS, SOMS)
    │   │   ├── mockData.ts                   <-- Initial seed data
    │   │   ├── types.ts                      <-- TypeScript definitions
    │   │   ├── components/
    │   │   │   ├── AdminNavbar.tsx           <-- Top navigation header
    │   │   │   ├── AdminSidebar.tsx          <-- Fixed, no-scroll, icon-free sidebar
    │   │   │   └── Modal.tsx                 <-- Accessible dialog modal
    │   │   └── pages/
    │   │       ├── AdminLogin.tsx            <-- Role-authenticated login
    │   │       ├── SuperAdminDashboard.tsx   <-- University-wide overview
    │   │       ├── DeptAdminDashboard.tsx    <-- Department-scoped dashboard
    │   │       ├── SubAdminManagement.tsx    <-- Super Admin sub-admin creation
    │   │       ├── AlumniApprovalView.tsx    <-- Scoped approve/reject queue
    │   │       ├── DepartmentContentManager.tsx <-- Manage events & posts
    │   │       ├── ChangePasswordView.tsx    <-- Secure self-service password update
    │   │       ├── DepartmentsDirectoryView.tsx <-- TU academic structure
    │   │       └── AuditLogsView.tsx         <-- System activity trail
    │   │
    │   ├── student/                          <-- STUDENT EXCLUSIVE PORTAL
    │   │   ├── StudentApp.tsx                <-- Student portal router (/student/*)
    │   │   ├── studentStore.tsx              <-- Enrolled student store & RSVPs
    │   │   ├── StudentNavbar.tsx             <-- Name only with hover dropdown
    │   │   ├── StudentFooter.tsx             <-- Replica footer
    │   │   ├── StudentHomePage.tsx           <-- Student home feed
    │   │   ├── StudentAboutPage.tsx          <-- Student about community
    │   │   ├── StudentStoriesPage.tsx        <-- Alumni career stories
    │   │   ├── StudentEventsPage.tsx         <-- Fixed-filter events calendar
    │   │   ├── StudentJobsPage.tsx           <-- Fixed-filter alumni jobs board
    │   │   └── StudentLogin.tsx              <-- Student roll number login
    │   │
    │   ├── alumni/                           <-- ALUMNI DASHBOARD SUBSYSTEM
    │   │   ├── AlumniApp.tsx                 <-- Alumni dashboard router (/alumni/*)
    │   │   ├── alumniStore.tsx               <-- Alumni store & contribution pipeline
    │   │   ├── components/                   <-- Alumni navigation & sidebar
    │   │   └── pages/                        <-- Stories, Jobs, Events, Mentoring
    │   │
    │   ├── pages/                            <-- PUBLIC WEBSITE (NO EVENTS)
    │   │   ├── HomePage.tsx                  <-- Public showcase (events removed)
    │   │   ├── AboutPage.tsx                 <-- Heritage, pillars, programs
    │   │   ├── StoriesPage.tsx               <-- Alumni feature stories
    │   │   └── EventsPage.tsx                <-- Redirects to /student/events
    │   │
    │   ├── components/                       <-- SHARED COMPONENTS
    │   │   ├── Navbar.tsx                    <-- Public navigation
    │   │   ├── Footer.tsx                    <-- Public footer with ribbon
    │   │   ├── Ribbons.tsx                   <-- Brand ribbons
    │   │   └── JoinModal.tsx                 <-- Public alumni registration form
    │   │
    │   ├── index.css                         <-- Global CSS with rectangular styling
    │   ├── App.tsx                           <-- Root application router
    │   └── main.tsx                          <-- React entrypoint
```

---

### 7. Route Table

| URL Path | Access Permission | Component | Description |
| :--- | :--- | :--- | :--- |
| `/` | Public | `HomePage` | Public homepage featuring heritage, alumni voices, news, and Join modal. |
| `/about` | Public | `AboutPage` | About the community, four network pillars, academic degree programs. |
| `/stories` | Public | `StoriesPage` | Curated alumni journeys and career reflections. |
| `/events` | Public Redirect | `Navigate` | Automatically redirects to `/student/events` (events are student-exclusive). |
| `/student` | Enrolled Student | `StudentHomePage` | Replica homepage with exclusive student privileges. |
| `/student/events` | Enrolled Student | `StudentEventsPage` | Department-default events calendar with non-dancing filter controls. |
| `/student/jobs` | Enrolled Student | `StudentJobsPage` | Alumni-posted jobs & referrals with department focus filter. |
| `/student/about` | Enrolled Student | `StudentAboutPage` | Full about page layout adapted for student engagement. |
| `/student/stories` | Enrolled Student | `StudentStoriesPage` | Career stories with mentorship access. |
| `/admin` | Admin / Sub-Admin | `AdminApp` | Root admin entrypoint (routes to login or dashboard). |
| `/admin/sub-admins` | Super Admin ONLY | `SubAdminManagement` | Provision department sub-admins from 32 TU departments. |
| `/admin/alumni-approval` | Dept Admin / Super Admin | `AlumniApprovalView` | Scoped verification queue (Dept admins see only their dept). |
| `/admin/content` | Dept Admin / Super Admin | `DepartmentContentManager` | Publish and remove department events, news, and posts. |
| `/admin/change-password` | All Admins | `ChangePasswordView` | Self-service secure password change. |
| `/alumni` | Verified Alumni | `AlumniApp` | Alumni dashboard portal (feed, stories, jobs, events). |

