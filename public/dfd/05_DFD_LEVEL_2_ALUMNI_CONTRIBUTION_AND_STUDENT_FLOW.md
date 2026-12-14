# Level 2 Data Flow Diagram (Alumni Contribution & Student Portal Pipeline)
## Processes 4.0 & 5.0: Job/Event Ingestion & Department-Focused Student Access

This Level 2 DFD details how verified alumni publish career opportunities and event proposals tagged with academic departments, and how enrolled students access these resources through an exclusive, department-prioritized portal.

---

### Level 2 DFD: Processes 4.0 & 5.0 Breakdown

```mermaid
flowchart TD
    %% Styling
    classDef entity fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef process fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#ffffff;
    classDef datastore fill:#172554,stroke:#60a5fa,stroke-width:2px,stroke-dasharray: 5 5,color:#93c5fd;

    %% Entities
    E2["Verified Alumni"]:::entity
    E3["Enrolled Student"]:::entity

    %% Sub-processes of 4.0 (Alumni Contribution)
    P41(("4.1<br/><b>Job Referral &amp;<br/>Internship Ingestion</b>")):::process
    P42(("4.2<br/><b>Event Proposal &amp;<br/>Webinar Submission</b>")):::process
    P43(("4.3<br/><b>Story &amp; Mentoring<br/>Profile Publishing</b>")):::process

    %% Sub-processes of 5.0 (Student Exclusive Experience)
    P51(("5.1<br/><b>Student Identity &amp;<br/>Dept Context Resolution</b>")):::process
    P52(("5.2<br/><b>Department-Default<br/>Filter Engine</b>")):::process
    P53(("5.3<br/><b>Multi-Department<br/>Filter Switcher</b>")):::process
    P54(("5.4<br/><b>Event RSVP &amp;<br/>Referral Dispatcher</b>")):::process
    P55(("5.5<br/><b>Hover Profile &amp;<br/>Credential Self-Service</b>")):::process

    %% Data Stores
    D2[("D2: Alumni Profiles Datastore")]:::datastore
    D3[("D3: Student Enrollment Datastore")]:::datastore
    D4[("D4: Academic Departments Catalog")]:::datastore
    D5[("D5: Department Events &amp; RSVPs Datastore")]:::datastore
    D6[("D6: Job Opportunities &amp; Referrals Datastore")]:::datastore
    D7[("D7: Community Stories Datastore")]:::datastore
    D8[("D8: System Audit &amp; Activity Logs")]:::datastore

    %% Flows: Alumni Contribution (4.0)
    E2 -- "1. Job Title, Company, Location, Type<br/>2. Requirements, Apply Link, Dept Tag" --> P41
    P41 -- "Store Alumni Job Posting" --> D6
    P41 -- "Log Job Posting Event" --> D8

    E2 -- "1. Event Title, Date, Time, Venue<br/>2. Category (Webinar/Reunion/Mentoring)<br/>3. Target Department Tag" --> P42
    P42 -- "Store Proposed Event Record" --> D5
    P42 -- "Log Event Submission" --> D8

    E2 -- "1. Career Story &amp; Advice<br/>2. Mentorship Availability Slots" --> P43
    P43 -- "Store Story Record" --> D7
    P43 -- "Update Alumni Profile &amp; Mentorship" --> D2

    %% Flows: Student Experience (5.0)
    E3 -- "Student Access Request" --> P51
    D3 -- "Fetch Student Dept ID (e.g. dept-cse)" --> P51
    P51 -- "Resolved Student Context" --> P52

    %% Default Filtering
    D5 -- "All Events" --> P52
    D6 -- "All Jobs" --> P52
    P52 -- "Default Filtered: Matches Student Dept" --> E3

    %% Filter Switching
    E3 -- "Filter Action (My Dept / All Depts / Specific Dept)" --> P53
    D4 -- "32 TU Departments Dropdown List" --> P53
    P53 <--> D5
    P53 <--> D6
    P53 -- "Dynamically Filtered Events/Jobs View" --> E3

    %% RSVP & Apply
    E3 -- "RSVP Click (Event ID)" --> P54
    P54 -- "Record Student RSVP (studentId, rollNo, timestamp)" --> D5
    P54 -- "RSVP Status (Registered / Cancel)" --> E3
    E3 -- "Apply for Job (Job ID)" --> P54
    D6 -- "Retrieve Referral Link / Recruiter Email" --> P54
    P54 -- "Direct Apply / Referral Portal" --> E3

    %% Student Navbar Self-Service
    E3 -- "Hover Name Dropdown Action<br/>(Update Profile, Change Password, Signout)" --> P55
    P55 <--> D3
    P55 -- "Profile / Password Update Success" --> E3
```

---

### Process Step Specifications

| Process # | Process Name | Trigger / Input | Functional Logic | Output Data Flow |
| :--- | :--- | :--- | :--- | :--- |
| **4.1** | **Job Referral & Internship Ingestion** | Alumni enters job form in Alumni Dashboard (`/alumni/jobs`). | Validates job details (role, company, type, application URL or email). Tags the posting with the alumnus's department or marks as university-wide. | Persists to **D6**; triggers student notification feed. |
| **4.2** | **Event Proposal & Webinar Submission** | Alumni proposes event in Alumni Dashboard (`/alumni/events`). | Captures title, category (`webinar`, `reunion`, `mentoring`, `meetup`), date badge, time, meeting link/room, and department scope. | Persists to **D5** with an empty RSVP list; records in **D8**. |
| **4.3** | **Story & Mentoring Publishing** | Alumni submits reflection via `/alumni/stories`. | Formats quote mark, bio, batch, advice for current students, and sets active mentorship status. | Stores publication in **D7** and updates **D2**. |
| **5.1** | **Student Identity Context Resolution** | Student logs in via `/student/login`. | Resolves student's authenticated session, extracting `studentId`, `fullName`, `rollNumber`, and `departmentId`. | Supplies student context object to student views. |
| **5.2** | **Department-Default Filter Engine** | Student navigates to `/student/events` or `/student/jobs`. | By default, initial view renders: `items.filter(item => item.departmentId === student.departmentId)`. Automatically labels active scope as "Viewing Computer Science & Engineering" (or student's respective department). | Feeds scoped calendar/job list to UI. |
| **5.3** | **Multi-Department Filter Switcher** | Student selects "All Departments" or picks from 32-department dropdown. | Dynamically applies filter without triggering full-page reload. The filter UI is pinned permanently to the right side of the control box (`flex-shrink: 0; margin-left: auto;`) to prevent dancing/jumping. | Re-renders events/jobs grid instantly. |
| **5.4** | **Event RSVP & Referral Dispatcher** | Student clicks "RSVP FOR EVENT" or "Apply Now". | For events: Appends `{ studentId, studentRoll, timestamp }` to event RSVP array in **D5**. Button toggles to rectangular "Registered &bull; [X] Cancel RSVP". For jobs: Dispatches student directly to application portal or referral email. | Confirms RSVP state or opens application link. |
| **5.5** | **Hover Profile & Credential Self-Service** | Student hovers over their name in the top-right navbar. | Displays dropdown menu with three clean options: `Update Profile`, `Update Password`, `Sign Out`. Displays zero roll numbers or department subtitles in the top bar for a professional look. | Launches modal dialogs or performs clean logout. |

---

### Student Navigation & Filter Stability Specifications

1. **Fixed Layout Guarantee**:
   The department filter controls in both `StudentEventsPage` and `StudentJobsPage` use:
   ```css
   .filter-bar-fixed {
     display: flex;
     align-items: center;
     justify-content: space-between;
     gap: 16px;
   }
   .filter-controls-right {
     display: flex;
     align-items: center;
     gap: 8px;
     margin-left: auto;
     flex-shrink: 0;
   }
   ```
   This ensures that changing filter values never shifts the container height or creates button jumping/dancing.

2. **Clean Student Navbar**:
   - Replaced multi-line labels with pure student full name.
   - Hover dropdown activates cleanly with transitions.
   - No public site button (keeps students focused on exclusive features).
   - Word "Student" removed from "Events" and "Jobs" navigation items.

