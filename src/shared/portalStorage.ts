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
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_ADMIN_USERS,
  INITIAL_ALUMNI_JOBS,
  INITIAL_ALUMNI_RECORDS,
  INITIAL_DEPARTMENT_EVENTS,
  INITIAL_DEPARTMENT_NOTICES,
  INITIAL_DEPARTMENT_STORIES,
  INITIAL_MENTORSHIP_BOOKINGS,
  INITIAL_STUDENT_RECORDS,
} from '../admin/mockData';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';

export const PORTAL_STORAGE_KEYS = {
  CURRENT_ADMIN: 'tu_alumni_admin_current_user',
  CURRENT_ALUMNI: 'tu_alumni_portal_current_alumni',
  CURRENT_STUDENT: 'tu_alumni_current_student',
  USERS: 'tu_alumni_admin_users',
  ALUMNI: 'tu_alumni_admin_alumni',
  STUDENTS: 'tu_alumni_students',
  EVENTS: 'tu_alumni_admin_events',
  STORIES: 'tu_alumni_admin_stories',
  NOTICES: 'tu_alumni_admin_notices',
  JOBS: 'tu_alumni_jobs',
  MENTORSHIP_BOOKINGS: 'tu_alumni_mentorship_bookings',
  RSVPS: 'tu_student_event_rsvps',
  JOB_APPLICATIONS: 'tu_student_job_applications',
  LOGS: 'tu_alumni_admin_logs',
} as const;

export const PORTAL_STORAGE_EVENT = 'tu-portal-storage';

/**
 * Reads a persisted collection from localStorage, initializing it with seed data
 * if absent so no entry point (e.g. JoinModal or public pages) ever overwrites initial data.
 */
export function readCollection<T>(key: string, seedData: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as T[];
      }
    }
    localStorage.setItem(key, JSON.stringify(seedData));
    return seedData;
  } catch {
    return seedData;
  }
}

export function writeCollection<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(PORTAL_STORAGE_EVENT, { detail: { key } }));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function readSessionItem<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSessionItem<T>(key: string, value: T | null): void {
  try {
    if (value) {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      localStorage.removeItem(key);
    }
    window.dispatchEvent(new CustomEvent(PORTAL_STORAGE_EVENT, { detail: { key } }));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Subscribes to both same-tab custom events and cross-tab `storage` events
 * for the specified storage keys.
 */
export function subscribePortalStorage(keys: string[], callback: () => void): () => void {
  const keySet = new Set(keys);

  const handleCustom = (event: Event) => {
    const detail = (event as CustomEvent<{ key?: string }>).detail;
    if (!detail?.key || keySet.has(detail.key)) {
      callback();
    }
  };

  const handleStorage = (event: StorageEvent) => {
    if (!event.key || keySet.has(event.key)) {
      callback();
    }
  };

  window.addEventListener(PORTAL_STORAGE_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(PORTAL_STORAGE_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export function appendAuditLog(entry: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog {
  const logs = readCollection<ActivityLog>(PORTAL_STORAGE_KEYS.LOGS, INITIAL_ACTIVITY_LOGS);
  const newLog: ActivityLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  writeCollection(PORTAL_STORAGE_KEYS.LOGS, [newLog, ...logs]);
  return newLog;
}

export interface PublicAlumniRegistrationInput {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  departmentId: string;
  programme: string;
  batch?: string;
  graduationYear: string | number;
  currentDesignation?: string;
  currentOrganization?: string;
  city?: string;
  linkedIn?: string;
  mentoringAvailable?: boolean;
  passCertificateName?: string;
  passCertificateType?: string;
  passCertificateDataUrl?: string;
}

/**
 * Registers an alumni application into the shared alumni collection without wiping seed data.
 */
export function registerAlumniApplication(
  input: PublicAlumniRegistrationInput
): { success: boolean; error?: string; record?: AlumniRecord } {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !input.fullName.trim()) {
    return { success: false, error: 'Full name and email address are required.' };
  }

  const list = readCollection<AlumniRecord>(PORTAL_STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI_RECORDS);
  const existing = list.find((a) => a.email.trim().toLowerCase() === cleanEmail);

  if (existing) {
    return {
      success: false,
      error: `An alumni profile for ${cleanEmail} already exists (Status: ${existing.status}).`,
    };
  }

  const dept = getDepartmentById(input.departmentId);
  const gradYear =
    typeof input.graduationYear === 'number'
      ? input.graduationYear
      : parseInt(String(input.graduationYear), 10) || new Date().getFullYear();

  const newRecord: AlumniRecord = {
    id: `alumni-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    fullName: input.fullName.trim(),
    email: cleanEmail,
    phone: input.phone?.trim() || '+91 90000 00000',
    password: input.password?.trim() || 'alumni123',
    departmentId: input.departmentId,
    departmentName: dept?.name || 'Computer Science and Engineering',
    schoolName: dept?.schoolName || 'School of Engineering',
    programme: input.programme.trim(),
    batch: input.batch?.trim() || `Class of ${gradYear}`,
    graduationYear: gradYear,
    currentDesignation: input.currentDesignation?.trim() || 'Software Engineer',
    currentOrganization: input.currentOrganization?.trim() || 'Tech Industry',
    city: input.city?.trim() || 'Guwahati',
    country: 'India',
    linkedIn: input.linkedIn?.trim() || undefined,
    mentoringAvailable: input.mentoringAvailable ?? false,
    passCertificateName: input.passCertificateName || undefined,
    passCertificateType: input.passCertificateType || undefined,
    passCertificateDataUrl: input.passCertificateDataUrl || undefined,
    status: 'PENDING',
    registeredAt: new Date().toISOString(),
  };

  writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, [newRecord, ...list]);
  appendAuditLog({
    actorId: newRecord.id,
    actorName: newRecord.fullName,
    actorRole: 'PUBLIC',
    action: 'REGISTER_ALUMNI',
    targetType: 'ALUMNI',
    targetId: newRecord.id,
    details: `Submitted alumni registration for ${newRecord.departmentName} (${newRecord.programme}, ${newRecord.batch})`,
  });

  return { success: true, record: newRecord };
}

export const SEED_DEFAULTS = {
  users: INITIAL_ADMIN_USERS as AdminUser[],
  alumni: INITIAL_ALUMNI_RECORDS as AlumniRecord[],
  students: INITIAL_STUDENT_RECORDS as StudentRecord[],
  events: INITIAL_DEPARTMENT_EVENTS as DepartmentEvent[],
  stories: INITIAL_DEPARTMENT_STORIES as DepartmentStory[],
  notices: INITIAL_DEPARTMENT_NOTICES as DepartmentNotice[],
  jobs: INITIAL_ALUMNI_JOBS as AlumniJob[],
  mentorshipBookings: INITIAL_MENTORSHIP_BOOKINGS as MentorshipBooking[],
  rsvps: [] as EventRSVP[],
  jobApplications: [] as JobApplication[],
  logs: INITIAL_ACTIVITY_LOGS as ActivityLog[],
};

export interface DepartmentScopeTargetable {
  departmentId?: string;
  departmentName?: string;
  targetDepartmentIds?: string[];
}

export interface ResolvedDepartmentTargets {
  departmentId: string;
  departmentName: string;
  targetDepartmentIds: string[];
}

/**
 * Resolves single, multiple, or 'ALL' department selections into normalized fields
 * that stay backward-compatible with legacy single-department consumers.
 */
export function resolveDepartmentTargets(
  selectedIds: string[] | undefined,
  fallbackDeptId: string
): ResolvedDepartmentTargets {
  const uniqueIds = Array.from(
    new Set((selectedIds ?? []).map((id) => id.trim()).filter(Boolean))
  );

  const selectedAllExplicitly = uniqueIds.includes('ALL');
  const selectedEveryDepartment =
    TEZPUR_UNIVERSITY_DEPARTMENTS.length > 0 &&
    TEZPUR_UNIVERSITY_DEPARTMENTS.every((dept) => uniqueIds.includes(dept.id));

  if (selectedAllExplicitly || selectedEveryDepartment) {
    return {
      departmentId: 'ALL',
      departmentName: 'All University Departments',
      targetDepartmentIds: ['ALL'],
    };
  }

  const effectiveIds = uniqueIds.length > 0 ? uniqueIds : [fallbackDeptId];
  const primaryId = effectiveIds[0] || fallbackDeptId;

  if (effectiveIds.length === 1) {
    const dept = getDepartmentById(primaryId);
    return {
      departmentId: primaryId,
      departmentName:
        dept?.name || (primaryId === 'ALL' ? 'All University Departments' : primaryId),
      targetDepartmentIds: [primaryId],
    };
  }

  const resolvedCodes = effectiveIds.map((id) => getDepartmentById(id)?.code || id);
  const resolvedNames = effectiveIds.map((id) => getDepartmentById(id)?.name || id);
  const departmentName =
    effectiveIds.length <= 2
      ? resolvedNames.join(' & ')
      : `${resolvedCodes.slice(0, 3).join(', ')}${
          effectiveIds.length > 3 ? ` +${effectiveIds.length - 3} more` : ''
        } (${effectiveIds.length} Depts)`;

  return {
    departmentId: primaryId,
    departmentName,
    targetDepartmentIds: effectiveIds,
  };
}

/**
 * Checks whether an event, job, or notice applies to a given department ID (or 'ALL').
 */
export function matchesDepartmentScope(
  item: DepartmentScopeTargetable,
  targetDeptId: string
): boolean {
  if (!targetDeptId || targetDeptId === 'ALL') return true;

  const targets = (item.targetDepartmentIds ?? []).filter(Boolean);
  if (targets.includes('ALL') || targets.includes(targetDeptId)) {
    return true;
  }

  if (item.departmentId === 'ALL' || item.departmentId === targetDeptId) {
    return true;
  }

  if (!item.departmentId && targets.length === 0) {
    return true;
  }

  const nameLower = (item.departmentName || '').toLowerCase();
  if (
    nameLower.includes('all university') ||
    nameLower.includes('all departments') ||
    nameLower.includes('university-wide')
  ) {
    return true;
  }

  return false;
}

/**
 * Returns structured code/name entries for rendering targeted department badges.
 */
export function getTargetedDepartmentDetails(
  item: DepartmentScopeTargetable
): { id: string; code: string; name: string }[] {
  const targets = (item.targetDepartmentIds ?? []).filter(Boolean);
  if (targets.includes('ALL') || item.departmentId === 'ALL') {
    return [{ id: 'ALL', code: 'ALL', name: 'All University Departments' }];
  }

  const ids =
    targets.length > 0
      ? targets
      : item.departmentId
        ? [item.departmentId]
        : [];

  return ids.map((id) => {
    const dept = getDepartmentById(id);
    return {
      id,
      code: dept?.code || id,
      name: dept?.name || item.departmentName || id,
    };
  });
}
