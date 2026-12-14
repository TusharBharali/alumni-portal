export type UserRole = 'SUPER_ADMIN' | 'DEPT_ADMIN';

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  schoolName?: string;
  status: AccountStatus;
  createdAt: string;
  lastLogin?: string;
}

export interface School {
  id: string;
  name: string;
  code: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  schoolId: string;
  schoolName: string;
  degreesOffered: string[];
}

export type AlumniStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AlumniRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password?: string;
  dashboardId?: string;
  departmentId: string;
  departmentName: string;
  schoolName: string;
  programme: string;
  batch: string;
  graduationYear: number;
  currentDesignation: string;
  currentOrganization: string;
  city: string;
  country: string;
  linkedIn?: string;
  github?: string;
  portfolio?: string;
  bio?: string;
  skills?: string[];
  mentoringAvailable?: boolean;
  mentoringTopics?: string[];
  mentoringNote?: string;
  status: AlumniStatus;
  passCertificateName?: string;
  passCertificateType?: string;
  passCertificatePath?: string;
  passCertificateDataUrl?: string;
  registeredAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface DepartmentEvent {
  id: string;
  departmentId: string;
  departmentName: string;
  targetDepartmentIds?: string[];
  title: string;
  category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
  categoryLabel: string;
  dateBadge: string;
  time: string;
  location: string;
  description: string;
  buttonLabel: string;
  createdAt: string;
  createdBy: string;
  authorAlumniId?: string;
  authorAdminId?: string;
  rsvpCount?: number;
}

export interface DepartmentStory {
  id: string;
  departmentId: string;
  departmentName: string;
  title: string;
  category: string;
  authorName: string;
  batch: string;
  designation: string;
  quote: string;
  fullStory?: string;
  imageUrl?: string;
  createdAt: string;
  createdBy: string;
  authorAlumniId?: string;
}

export interface DepartmentNotice {
  id: string;
  departmentId: string;
  departmentName: string;
  targetDepartmentIds?: string[];
  title: string;
  content: string;
  date: string;
  isPinned: boolean;
  createdAt: string;
  createdBy: string;
  authorAdminId?: string;
}

export interface AlumniJob {
  id: string;
  alumniId: string;
  authorAdminId?: string;
  alumniName: string;
  alumniEmail: string;
  departmentId?: string;
  departmentName: string;
  targetDepartmentIds?: string[];
  batch: string;
  title: string;
  company: string;
  location: string;
  jobType: 'Full-time' | 'Internship' | 'Contract' | 'Remote';
  experienceLevel: string;
  description: string;
  requirements: string;
  applyUrlOrEmail: string;
  createdAt: string;
}

export interface MentorshipBooking {
  id: string;
  alumniId: string;
  alumniName?: string;
  studentId?: string;
  studentName: string;
  studentEmail: string;
  studentRoll: string;
  departmentId?: string;
  departmentName: string;
  topic: string;
  message: string;
  preferredDate: string;
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED';
  createdAt: string;
}

export interface EventRSVP {
  id: string;
  eventId: string;
  studentId: string;
  studentRoll: string;
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  departmentName?: string;
  programme?: string;
  attendanceMode?: 'Online' | 'In-Person';
  focusArea?: string;
  portfolioOrResumeUrl?: string;
  questionsOrNotes?: string;
  timestamp: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  alumniId: string;
  studentId: string;
  studentName: string;
  studentRoll: string;
  studentEmail: string;
  departmentName: string;
  programme: string;
  note: string;
  status: 'PENDING' | 'REFERRED' | 'REVIEWED';
  createdAt: string;
}

export type StudentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface StudentRecord {
  id: string;
  fullName: string;
  rollNumber: string;
  email: string;
  password?: string;
  departmentId: string;
  departmentName: string;
  schoolName: string;
  programme: string;
  currentSemester: string | number;
  batch: string;
  status: StudentStatus;
  registeredAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'ALUMNI' | 'STUDENT' | 'PUBLIC';
  action: string;
  targetType:
    | 'ALUMNI'
    | 'SUB_ADMIN'
    | 'AUTH'
    | 'SYSTEM'
    | 'EVENT'
    | 'STORY'
    | 'NOTICE'
    | 'JOB'
    | 'MENTORSHIP'
    | 'STUDENT'
    | 'RSVP'
    | 'REFERRAL';
  targetId: string;
  details: string;
  timestamp: string;
}
