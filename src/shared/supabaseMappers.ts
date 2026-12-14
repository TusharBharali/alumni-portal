import type { Database } from '../lib/database.types';
import {
  ActivityLog,
  AdminUser,
  AlumniJob,
  AlumniRecord,
  DepartmentEvent,
  DepartmentNotice,
  DepartmentStory,
  EventRSVP,
  JobApplication,
  MentorshipBooking,
  StudentRecord,
} from '../admin/types';

type Tables = Database['public']['Tables'];
type Views = Database['public']['Views'];

export function mapAdminUserRow(row: Tables['admin_users']['Row']): AdminUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as AdminUser['role'],
    departmentId: row.department_id || undefined,
    departmentName: row.department_name || undefined,
    schoolName: row.school_name || undefined,
    status: row.status as AdminUser['status'],
    createdAt: row.created_at,
    lastLogin: row.last_login || undefined,
  };
}

export function mapAlumniRow(row: Tables['alumni']['Row']): AlumniRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    dashboardId: row.dashboard_id || undefined,
    departmentId: row.department_id,
    departmentName: row.department_name,
    schoolName: row.school_name,
    programme: row.programme,
    batch: row.batch,
    graduationYear: row.graduation_year,
    currentDesignation: row.current_designation,
    currentOrganization: row.current_organization,
    city: row.city,
    country: row.country,
    linkedIn: row.linkedin_url || undefined,
    github: row.github_url || undefined,
    portfolio: row.portfolio_url || undefined,
    bio: row.bio || undefined,
    skills: row.skills || [],
    mentoringAvailable: row.mentoring_available,
    mentoringTopics: row.mentoring_topics || [],
    mentoringNote: row.mentoring_note || undefined,
    passCertificateName: row.pass_certificate_name || undefined,
    passCertificateType: row.pass_certificate_type || undefined,
    passCertificatePath: row.pass_certificate_path || undefined,
    status: row.status as AlumniRecord['status'],
    registeredAt: row.registered_at,
    reviewedAt: row.reviewed_at || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewNotes: row.review_notes || undefined,
  };
}

export function mapAlumniDirectoryRow(row: Views['alumni_directory']['Row']): AlumniRecord {
  return {
    id: row.id || '',
    fullName: row.full_name || '',
    email: '',
    phone: '',
    departmentId: row.department_id || '',
    departmentName: row.department_name || '',
    schoolName: row.school_name || '',
    programme: row.programme || '',
    batch: row.batch || '',
    graduationYear: row.graduation_year || 2020,
    currentDesignation: row.current_designation || '',
    currentOrganization: row.current_organization || '',
    city: row.city || '',
    country: row.country || 'India',
    linkedIn: row.linkedin_url || undefined,
    github: row.github_url || undefined,
    portfolio: row.portfolio_url || undefined,
    bio: row.bio || undefined,
    skills: row.skills || [],
    mentoringAvailable: Boolean(row.mentoring_available),
    mentoringTopics: row.mentoring_topics || [],
    mentoringNote: row.mentoring_note || undefined,
    status: (row.status as AlumniRecord['status']) || 'APPROVED',
    registeredAt: new Date().toISOString(),
  };
}

export function mapStudentRow(row: Tables['students']['Row']): StudentRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    rollNumber: row.roll_number,
    email: row.email,
    departmentId: row.department_id,
    departmentName: row.department_name,
    schoolName: row.school_name,
    programme: row.programme,
    currentSemester: row.current_semester,
    batch: row.batch,
    status: row.status as StudentRecord['status'],
    registeredAt: row.registered_at,
    reviewedAt: row.reviewed_at || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewNotes: row.review_notes || undefined,
  };
}

export function mapEventRow(row: Tables['events']['Row']): DepartmentEvent {
  return {
    id: row.id,
    departmentId: row.department_id || 'ALL',
    departmentName: row.department_name,
    targetDepartmentIds: row.target_department_ids?.length
      ? row.target_department_ids
      : row.department_id
        ? [row.department_id]
        : ['ALL'],
    title: row.title,
    category: row.category as DepartmentEvent['category'],
    categoryLabel: row.category_label,
    dateBadge: row.date_badge,
    time: row.event_time,
    location: row.location,
    description: row.description,
    buttonLabel: row.button_label,
    createdAt: row.created_at,
    createdBy: row.created_by,
    authorAlumniId: row.author_alumni_id || undefined,
    authorAdminId: row.author_admin_id || undefined,
    rsvpCount: row.rsvp_count ?? 0,
  };
}

export function mapEventRsvpRow(row: Tables['event_rsvps']['Row']): EventRSVP {
  return {
    id: row.id,
    eventId: row.event_id,
    studentId: row.student_id,
    studentRoll: row.student_roll,
    studentName: row.student_name,
    studentEmail: row.student_email || undefined,
    studentPhone: row.student_phone || undefined,
    departmentName: row.department_name || undefined,
    programme: row.programme || undefined,
    attendanceMode: (row.attendance_mode as EventRSVP['attendanceMode']) || undefined,
    focusArea: row.focus_area || undefined,
    portfolioOrResumeUrl: row.portfolio_or_resume_url || undefined,
    questionsOrNotes: row.questions_or_notes || undefined,
    timestamp: row.created_at,
  };
}

export function mapStoryRow(row: Tables['stories']['Row']): DepartmentStory {
  return {
    id: row.id,
    departmentId: row.department_id,
    departmentName: row.department_name,
    title: row.title,
    category: row.category,
    authorName: row.author_name,
    batch: row.batch,
    designation: row.designation,
    quote: row.quote,
    fullStory: row.full_story || undefined,
    imageUrl: row.image_url || undefined,
    createdAt: row.created_at,
    createdBy: row.created_by,
    authorAlumniId: row.author_alumni_id || undefined,
  };
}

export function mapNoticeRow(row: Tables['notices']['Row']): DepartmentNotice {
  return {
    id: row.id,
    departmentId: row.department_id || 'ALL',
    departmentName: row.department_name,
    targetDepartmentIds: row.target_department_ids?.length
      ? row.target_department_ids
      : row.department_id
        ? [row.department_id]
        : ['ALL'],
    title: row.title,
    content: row.content,
    date: row.display_date,
    isPinned: row.is_pinned,
    createdAt: row.created_at,
    createdBy: row.created_by,
    authorAdminId: row.author_admin_id || undefined,
  };
}

export function mapJobRow(row: Tables['jobs']['Row']): AlumniJob {
  return {
    id: row.id,
    alumniId: row.author_alumni_id || row.author_admin_id || row.id,
    authorAdminId: row.author_admin_id || undefined,
    alumniName: row.poster_name,
    alumniEmail: row.poster_email,
    departmentId: row.department_id || undefined,
    departmentName: row.department_name,
    targetDepartmentIds: row.target_department_ids?.length
      ? row.target_department_ids
      : row.department_id
        ? [row.department_id]
        : ['ALL'],
    batch: row.batch,
    title: row.title,
    company: row.company,
    location: row.location,
    jobType: row.job_type as AlumniJob['jobType'],
    experienceLevel: row.experience_level,
    description: row.description,
    requirements: row.requirements,
    applyUrlOrEmail: row.apply_url_or_email,
    createdAt: row.created_at,
  };
}

export function mapJobApplicationRow(row: Tables['job_applications']['Row']): JobApplication {
  return {
    id: row.id,
    jobId: row.job_id,
    jobTitle: row.job_title,
    company: row.company,
    alumniId: row.alumni_id || '',
    studentId: row.student_id,
    studentName: row.student_name,
    studentRoll: row.student_roll,
    studentEmail: row.student_email,
    departmentName: row.department_name,
    programme: row.programme,
    note: row.note,
    status: row.status as JobApplication['status'],
    createdAt: row.created_at,
  };
}

export function mapMentorshipBookingRow(
  row: Tables['mentorship_bookings']['Row']
): MentorshipBooking {
  return {
    id: row.id,
    alumniId: row.alumni_id,
    alumniName: row.alumni_name || undefined,
    studentId: row.student_id || undefined,
    studentName: row.student_name,
    studentEmail: row.student_email,
    studentRoll: row.student_roll,
    departmentId: row.department_id || undefined,
    departmentName: row.department_name,
    topic: row.topic,
    message: row.message,
    preferredDate: row.preferred_date,
    status: row.status as MentorshipBooking['status'],
    createdAt: row.created_at,
  };
}

export function mapActivityLogRow(row: Tables['activity_logs']['Row']): ActivityLog {
  return {
    id: row.id,
    actorId: row.actor_id,
    actorName: row.actor_name,
    actorRole: row.actor_role as ActivityLog['actorRole'],
    action: row.action,
    targetType: row.target_type as ActivityLog['targetType'],
    targetId: row.target_id,
    details: row.details,
    timestamp: row.created_at,
  };
}
