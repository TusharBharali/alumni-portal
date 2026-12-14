import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AccountStatus,
  AdminUser,
  AlumniRecord,
  StudentRecord,
  ActivityLog,
  DepartmentEvent,
  DepartmentStory,
  DepartmentNotice,
  AlumniJob,
  EventRSVP,
  MentorshipBooking,
} from './types';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from './departmentsData';
import { adminSupabase, isSupabaseConfigured } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  matchesDepartmentScope,
  readCollection,
  readSessionItem,
  resolveDepartmentTargets,
  subscribePortalStorage,
  writeCollection,
  writeSessionItem,
} from '../shared/portalStorage';
import {
  mapActivityLogRow,
  mapAdminUserRow,
  mapAlumniRow,
  mapEventRow,
  mapEventRsvpRow,
  mapJobRow,
  mapMentorshipBookingRow,
  mapNoticeRow,
  mapStoryRow,
  mapStudentRow,
} from '../shared/supabaseMappers';
import {
  invokePortalAuth,
  registerStudentInSupabase,
  writeSupabaseAuditLog,
} from '../shared/supabasePortal';

interface CreateSubAdminInput {
  name: string;
  email: string;
  password?: string;
  departmentId: string;
}

export interface CreateEventInput {
  departmentId?: string;
  departmentName?: string;
  targetDepartmentIds?: string[];
  title: string;
  category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
  categoryLabel: string;
  dateBadge: string;
  time: string;
  location: string;
  description: string;
  buttonLabel: string;
}

export interface CreateStoryInput {
  departmentId?: string;
  departmentName?: string;
  title: string;
  category: string;
  authorName: string;
  batch: string;
  designation: string;
  quote: string;
  fullStory?: string;
  imageUrl?: string;
}

export interface CreateNoticeInput {
  departmentId?: string;
  departmentName?: string;
  targetDepartmentIds?: string[];
  title: string;
  content: string;
  isPinned?: boolean;
}

export interface CreateJobInput {
  departmentId?: string;
  targetDepartmentIds?: string[];
  title: string;
  company: string;
  location: string;
  jobType: 'Full-time' | 'Internship' | 'Contract' | 'Remote';
  experienceLevel: string;
  description: string;
  requirements: string;
  applyUrlOrEmail: string;
  contactName?: string;
  contactEmail?: string;
  batch?: string;
}

export interface RegisterStudentInput {
  fullName: string;
  rollNumber: string;
  email: string;
  password?: string;
  departmentId: string;
  programme: string;
  currentSemester: string | number;
  batch: string;
}

interface AdminStoreContextType {
  currentUser: AdminUser | null;
  users: AdminUser[];
  alumni: AlumniRecord[];
  students: StudentRecord[];
  events: DepartmentEvent[];
  stories: DepartmentStory[];
  notices: DepartmentNotice[];
  jobs: AlumniJob[];
  eventRsvps: EventRSVP[];
  mentorshipBookings: MentorshipBooking[];
  logs: ActivityLog[];
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  resetSubAdminPassword: (
    subAdminId: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  createSubAdmin: (input: CreateSubAdminInput) => Promise<{ success: boolean; error?: string }>;
  toggleSubAdminStatus: (userId: string) => Promise<void>;
  deleteSubAdmin: (userId: string) => Promise<void>;
  approveAlumni: (alumniId: string, notes?: string) => Promise<{ success: boolean; error?: string }>;
  rejectAlumni: (alumniId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  approveStudent: (
    studentId: string,
    notes?: string
  ) => Promise<{ success: boolean; error?: string }>;
  rejectStudent: (
    studentId: string,
    reason: string
  ) => Promise<{ success: boolean; error?: string }>;
  registerStudent: (
    input: RegisterStudentInput
  ) => Promise<{ success: boolean; error?: string; student?: StudentRecord }>;
  getScopedAlumni: () => AlumniRecord[];
  getScopedStudents: () => StudentRecord[];
  getScopedEvents: () => DepartmentEvent[];
  getScopedStories: () => DepartmentStory[];
  getScopedNotices: () => DepartmentNotice[];
  getScopedJobs: () => AlumniJob[];
  addDepartmentEvent: (input: CreateEventInput) => Promise<{ success: boolean; error?: string }>;
  deleteDepartmentEvent: (eventId: string) => Promise<{ success: boolean; error?: string }>;
  addDepartmentStory: (input: CreateStoryInput) => Promise<{ success: boolean; error?: string }>;
  deleteDepartmentStory: (storyId: string) => Promise<{ success: boolean; error?: string }>;
  addDepartmentNotice: (input: CreateNoticeInput) => Promise<{ success: boolean; error?: string }>;
  deleteDepartmentNotice: (noticeId: string) => Promise<{ success: boolean; error?: string }>;
  addDepartmentJob: (input: CreateJobInput) => Promise<{ success: boolean; error?: string }>;
  deleteAlumniJob: (jobId: string) => Promise<{ success: boolean; error?: string }>;
  getScopedStats: () => {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    subAdminsCount: number;
    departmentsCount: number;
    eventsCount: number;
    storiesCount: number;
    jobsCount: number;
    studentsCount: number;
    pendingStudentsCount: number;
  };
}

const AdminStoreContext = createContext<AdminStoreContextType | undefined>(undefined);

export const AdminStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(() =>
    readSessionItem<AdminUser>(PORTAL_STORAGE_KEYS.CURRENT_ADMIN)
  );

  const [users, setUsers] = useState<AdminUser[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.USERS, SEED_DEFAULTS.users)
  );

  const [alumni, setAlumni] = useState<AlumniRecord[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni)
  );

  const [students, setStudents] = useState<StudentRecord[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students)
  );

  const [events, setEvents] = useState<DepartmentEvent[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events)
  );

  const [stories, setStories] = useState<DepartmentStory[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories)
  );

  const [notices, setNotices] = useState<DepartmentNotice[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.NOTICES, SEED_DEFAULTS.notices)
  );

  const [jobs, setJobs] = useState<AlumniJob[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs)
  );

  const [eventRsvps, setEventRsvps] = useState<EventRSVP[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps)
  );

  const [mentorshipBookings, setMentorshipBookings] = useState<MentorshipBooking[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
  );

  const [logs, setLogs] = useState<ActivityLog[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.LOGS, SEED_DEFAULTS.logs)
  );

  useEffect(() => {
    writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_ADMIN, currentUser);
  }, [currentUser]);

  const loadFromSupabase = useCallback(async (activeAdmin: AdminUser | null) => {
    if (!adminSupabase || !isSupabaseConfigured || !activeAdmin) return;

    try {
      const [
        usersRes,
        alumniRes,
        studentsRes,
        eventsRes,
        storiesRes,
        noticesRes,
        jobsRes,
        rsvpsRes,
        bookingsRes,
        logsRes,
      ] = await Promise.all([
        adminSupabase.from('admin_users').select('*').order('created_at', { ascending: false }),
        adminSupabase.from('alumni').select('*').order('registered_at', { ascending: false }),
        adminSupabase.from('students').select('*').order('registered_at', { ascending: false }),
        adminSupabase.from('events').select('*').order('created_at', { ascending: false }),
        adminSupabase.from('stories').select('*').order('created_at', { ascending: false }),
        adminSupabase.from('notices').select('*').order('created_at', { ascending: false }),
        adminSupabase.from('jobs').select('*').order('created_at', { ascending: false }),
        adminSupabase.from('event_rsvps').select('*').order('created_at', { ascending: false }),
        adminSupabase
          .from('mentorship_bookings')
          .select('*')
          .order('created_at', { ascending: false }),
        adminSupabase
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      if (usersRes.data && !usersRes.error) {
        const mapped = usersRes.data.map(mapAdminUserRow);
        setUsers(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.USERS, mapped);
      }
      if (alumniRes.data && !alumniRes.error) {
        const mapped = alumniRes.data.map(mapAlumniRow);
        setAlumni(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, mapped);
      }
      if (studentsRes.data && !studentsRes.error) {
        const mapped = studentsRes.data.map(mapStudentRow);
        setStudents(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, mapped);
      }
      if (eventsRes.data && !eventsRes.error) {
        const mapped = eventsRes.data.map(mapEventRow);
        setEvents(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.EVENTS, mapped);
      }
      if (storiesRes.data && !storiesRes.error) {
        const mapped = storiesRes.data.map(mapStoryRow);
        setStories(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.STORIES, mapped);
      }
      if (noticesRes.data && !noticesRes.error) {
        const mapped = noticesRes.data.map(mapNoticeRow);
        setNotices(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.NOTICES, mapped);
      }
      if (jobsRes.data && !jobsRes.error) {
        const mapped = jobsRes.data.map(mapJobRow);
        setJobs(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.JOBS, mapped);
      }
      if (rsvpsRes.data && !rsvpsRes.error) {
        const mapped = rsvpsRes.data.map(mapEventRsvpRow);
        setEventRsvps(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.RSVPS, mapped);
      }
      if (bookingsRes.data && !bookingsRes.error) {
        setMentorshipBookings(bookingsRes.data.map(mapMentorshipBookingRow));
      }
      if (logsRes.data && !logsRes.error) {
        const mapped = logsRes.data.map(mapActivityLogRow);
        setLogs(mapped);
        writeCollection(PORTAL_STORAGE_KEYS.LOGS, mapped);
      }
    } catch {
      // Retain local cache fallback if offline
    }
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      if (!adminSupabase || !isSupabaseConfigured) return;

      try {
        const {
          data: { session },
        } = await adminSupabase.auth.getSession();

        if (!session?.user) {
          if (active && currentUser) {
            setCurrentUser(null);
          }
          return;
        }

        const { data: adminRow } = await adminSupabase
          .from('admin_users')
          .select('*')
          .eq('auth_uid', session.user.id)
          .maybeSingle();

        if (!active) return;

        if (adminRow && adminRow.status === 'ACTIVE') {
          const mappedAdmin = mapAdminUserRow(adminRow);
          setCurrentUser(mappedAdmin);
          await loadFromSupabase(mappedAdmin);
        } else {
          await adminSupabase.auth.signOut();
          setCurrentUser(null);
        }
      } catch {
        // Keep cache fallback if offline
      }
    };

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, [loadFromSupabase]);

  const reloadFromStorage = useCallback(() => {
    setUsers(readCollection(PORTAL_STORAGE_KEYS.USERS, SEED_DEFAULTS.users));
    setAlumni(readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni));
    setStudents(readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students));
    setEvents(readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events));
    setStories(readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories));
    setNotices(readCollection(PORTAL_STORAGE_KEYS.NOTICES, SEED_DEFAULTS.notices));
    setJobs(readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs));
    setEventRsvps(readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps));
    setMentorshipBookings(
      readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
    );
    setLogs(readCollection(PORTAL_STORAGE_KEYS.LOGS, SEED_DEFAULTS.logs));
  }, []);

  useEffect(() => {
    return subscribePortalStorage(
      [
        PORTAL_STORAGE_KEYS.USERS,
        PORTAL_STORAGE_KEYS.ALUMNI,
        PORTAL_STORAGE_KEYS.STUDENTS,
        PORTAL_STORAGE_KEYS.EVENTS,
        PORTAL_STORAGE_KEYS.STORIES,
        PORTAL_STORAGE_KEYS.NOTICES,
        PORTAL_STORAGE_KEYS.JOBS,
        PORTAL_STORAGE_KEYS.RSVPS,
        PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS,
        PORTAL_STORAGE_KEYS.LOGS,
      ],
      reloadFromStorage
    );
  }, [reloadFromStorage]);

  const addLog = async (
    action: string,
    targetType: ActivityLog['targetType'],
    targetId: string,
    details: string,
    actor: AdminUser | null = currentUser
  ) => {
    if (!actor) return;
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      targetType,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    const nextLogs = [newLog, ...logs];
    setLogs(nextLogs);
    writeCollection(PORTAL_STORAGE_KEYS.LOGS, nextLogs);
    await writeSupabaseAuditLog(adminSupabase, newLog);
  };

  const getAdminAccessToken = async (): Promise<string | undefined> => {
    if (!adminSupabase) return undefined;
    const {
      data: { session },
    } = await adminSupabase.auth.getSession();
    return session?.access_token;
  };

  const login = async (email: string, password?: string) => {
    if (!password) {
      return { success: false, error: 'Password is required to sign in.' };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const authRes = await invokePortalAuth<Database['public']['Tables']['admin_users']['Row']>({
        action: 'login',
        portal: 'admin',
        identifier: email,
        password,
      });

      if (!authRes.success || !authRes.session || !authRes.record) {
        return {
          success: false,
          error: authRes.error || 'Authentication failed. Please check your credentials.',
        };
      }

      await adminSupabase.auth.setSession({
        access_token: authRes.session.access_token,
        refresh_token: authRes.session.refresh_token,
      });

      const mappedAdmin = mapAdminUserRow(authRes.record);
      setCurrentUser(mappedAdmin);
      await loadFromSupabase(mappedAdmin);
      return { success: true };
    }

    const cleanEmail = email.trim().toLowerCase();
    const latestUsers = readCollection(PORTAL_STORAGE_KEYS.USERS, SEED_DEFAULTS.users);
    const user = latestUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { success: false, error: 'No administrator account found with this email address.' };
    }
    if (user.status !== 'ACTIVE') {
      return { success: false, error: 'This administrator account is currently deactivated.' };
    }
    if (user.password && user.password !== password) {
      return { success: false, error: 'Invalid password.' };
    }

    const updatedUser: AdminUser = { ...user, lastLogin: new Date().toISOString() };
    setCurrentUser(updatedUser);
    return { success: true };
  };

  const logout = async () => {
    if (currentUser) {
      await addLog('LOGOUT', 'AUTH', currentUser.id, `${currentUser.name} signed out`, currentUser);
    }
    if (adminSupabase && isSupabaseConfigured) {
      await adminSupabase.auth.signOut();
    }
    setCurrentUser(null);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    if (!newPassword || newPassword.trim().length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const verify = await adminSupabase.auth.signInWithPassword({
        email: currentUser.email,
        password: currentPassword,
      });
      if (verify.error) {
        return { success: false, error: 'Current password does not match records.' };
      }

      const { error } = await adminSupabase.auth.updateUser({
        password: newPassword.trim(),
      });
      if (error) {
        return { success: false, error: error.message };
      }

      await addLog(
        'CHANGE_PASSWORD',
        'AUTH',
        currentUser.id,
        `Password changed successfully for account ${currentUser.email}`
      );
      return { success: true };
    }

    if (currentPassword !== (currentUser.password || 'admin123')) {
      return { success: false, error: 'Current password does not match records.' };
    }
    return { success: true };
  };

  const resetSubAdminPassword = async (subAdminId: string, newPassword: string) => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
      return {
        success: false,
        error: 'Permission denied: Only Super Administrator can reset sub-admin passwords.',
      };
    }

    if (!newPassword || newPassword.trim().length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const token = await getAdminAccessToken();
      const res = await invokePortalAuth(
        {
          action: 'admin-reset-password',
          subAdminId,
          newPassword: newPassword.trim(),
        },
        token
      );
      if (!res.success) {
        return { success: false, error: res.error || 'Failed to reset sub-admin password.' };
      }
      await loadFromSupabase(currentUser);
      return { success: true };
    }

    const nextUsers = users.map((u) => (u.id === subAdminId ? { ...u, password: newPassword } : u));
    setUsers(nextUsers);
    writeCollection(PORTAL_STORAGE_KEYS.USERS, nextUsers);
    return { success: true };
  };

  const createSubAdmin = async (input: CreateSubAdminInput) => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
      return {
        success: false,
        error: 'Permission denied: Only Super Administrator can create sub-admins.',
      };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const token = await getAdminAccessToken();
      const res = await invokePortalAuth(
        {
          action: 'admin-create-subadmin',
          input,
        },
        token
      );

      if (!res.success) {
        return { success: false, error: res.error || 'Failed to create department sub-admin.' };
      }

      await loadFromSupabase(currentUser);
      return { success: true };
    }

    const cleanEmail = input.email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'An administrator account with this email address already exists.' };
    }
    const dept = getDepartmentById(input.departmentId);
    if (!dept) return { success: false, error: 'Invalid department selection.' };

    const newSubAdmin: AdminUser = {
      id: `user-dept-${Date.now()}`,
      name: input.name.trim(),
      email: cleanEmail,
      password: input.password || 'admin123',
      role: 'DEPT_ADMIN',
      departmentId: dept.id,
      departmentName: dept.name,
      schoolName: dept.schoolName,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [newSubAdmin, ...users];
    setUsers(nextUsers);
    writeCollection(PORTAL_STORAGE_KEYS.USERS, nextUsers);
    return { success: true };
  };

  const toggleSubAdminStatus = async (userId: string) => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') return;
    const target = users.find((u) => u.id === userId);
    if (!target || target.role === 'SUPER_ADMIN') return;

    const newStatus: AccountStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    if (adminSupabase && isSupabaseConfigured) {
      const { error } = await adminSupabase
        .from('admin_users')
        .update({ status: newStatus })
        .eq('id', userId);
      if (error) return;
    }

    const nextUsers = users.map((u) => (u.id === userId ? { ...u, status: newStatus } : u));
    setUsers(nextUsers);
    writeCollection(PORTAL_STORAGE_KEYS.USERS, nextUsers);
    await addLog('TOGGLE_STATUS', 'SUB_ADMIN', userId, `Changed status of ${target.name} to ${newStatus}`);
  };

  const deleteSubAdmin = async (userId: string) => {
    if (!currentUser || currentUser.role !== 'SUPER_ADMIN') return;
    const target = users.find((u) => u.id === userId);
    if (!target || target.role === 'SUPER_ADMIN') return;

    if (adminSupabase && isSupabaseConfigured) {
      const token = await getAdminAccessToken();
      const res = await invokePortalAuth(
        {
          action: 'admin-delete-subadmin',
          userId,
        },
        token
      );
      if (res.success) {
        await loadFromSupabase(currentUser);
      }
      return;
    }

    const nextUsers = users.filter((u) => u.id !== userId);
    setUsers(nextUsers);
    writeCollection(PORTAL_STORAGE_KEYS.USERS, nextUsers);
  };

  const approveAlumni = async (alumniId: string, notes?: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const record = alumni.find((a) => a.id === alumniId);
    if (!record) return { success: false, error: 'Alumni record not found' };

    if (currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId !== record.departmentId) {
      return {
        success: false,
        error: `Permission Denied: As admin for ${currentUser.departmentName}, you cannot approve alumni from ${record.departmentName}.`,
      };
    }

    const dashboardId =
      record.dashboardId ||
      `TU-ALUM-${record.graduationYear || 2026}-${Math.floor(100 + Math.random() * 900)}`;
    const reviewedAt = new Date().toISOString();
    const reviewNotes =
      notes?.trim() ||
      `Approved by ${currentUser.name} (${
        currentUser.role === 'SUPER_ADMIN' ? 'Super Admin' : currentUser.departmentName + ' Admin'
      })`;

    if (adminSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await adminSupabase
        .from('alumni')
        .update({
          status: 'APPROVED',
          dashboard_id: dashboardId,
          reviewed_at: reviewedAt,
          reviewed_by: currentUser.name,
          review_notes: reviewNotes,
        })
        .eq('id', alumniId)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to approve alumni.' };
      }

      const mapped = mapAlumniRow(savedRow);
      const nextAlumni = alumni.map((a) => (a.id === alumniId ? mapped : a));
      setAlumni(nextAlumni);
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextAlumni);
      await addLog(
        'APPROVE_ALUMNI',
        'ALUMNI',
        record.id,
        `Approved ${record.fullName} (${record.programme}, ${record.departmentName})`
      );
      return { success: true };
    }

    const updatedAlumni: AlumniRecord = {
      ...record,
      status: 'APPROVED',
      dashboardId,
      reviewedAt,
      reviewedBy: currentUser.name,
      reviewNotes,
    };
    const nextAlumni = alumni.map((a) => (a.id === alumniId ? updatedAlumni : a));
    setAlumni(nextAlumni);
    writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextAlumni);
    return { success: true };
  };

  const rejectAlumni = async (alumniId: string, reason: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const record = alumni.find((a) => a.id === alumniId);
    if (!record) return { success: false, error: 'Alumni record not found' };

    if (currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId !== record.departmentId) {
      return {
        success: false,
        error: `Permission Denied: As admin for ${currentUser.departmentName}, you cannot reject alumni from ${record.departmentName}.`,
      };
    }

    const reviewedAt = new Date().toISOString();

    if (adminSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await adminSupabase
        .from('alumni')
        .update({
          status: 'REJECTED',
          reviewed_at: reviewedAt,
          reviewed_by: currentUser.name,
          review_notes: reason.trim(),
        })
        .eq('id', alumniId)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to reject alumni.' };
      }

      const mapped = mapAlumniRow(savedRow);
      const nextAlumni = alumni.map((a) => (a.id === alumniId ? mapped : a));
      setAlumni(nextAlumni);
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextAlumni);
      await addLog(
        'REJECT_ALUMNI',
        'ALUMNI',
        record.id,
        `Rejected ${record.fullName} (${record.departmentName}): ${reason.trim()}`
      );
      return { success: true };
    }

    const updatedAlumni: AlumniRecord = {
      ...record,
      status: 'REJECTED',
      reviewedAt,
      reviewedBy: currentUser.name,
      reviewNotes: reason.trim(),
    };
    const nextAlumni = alumni.map((a) => (a.id === alumniId ? updatedAlumni : a));
    setAlumni(nextAlumni);
    writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextAlumni);
    return { success: true };
  };

  const getScopedAlumni = (): AlumniRecord[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return alumni;
    return alumni.filter((a) => a.departmentId === currentUser.departmentId);
  };

  const approveStudent = async (studentId: string, notes?: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const student = students.find((s) => s.id === studentId);
    if (!student) return { success: false, error: 'Student record not found' };

    if (currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId !== student.departmentId) {
      return {
        success: false,
        error: `Permission Denied: As admin for ${currentUser.departmentName}, you cannot approve students from ${student.departmentName}.`,
      };
    }

    const reviewedAt = new Date().toISOString();
    const reviewNotes =
      notes?.trim() ||
      `Enrollment verified by ${currentUser.name} (${
        currentUser.role === 'SUPER_ADMIN' ? 'Super Admin' : currentUser.departmentName + ' Admin'
      })`;

    if (adminSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await adminSupabase
        .from('students')
        .update({
          status: 'APPROVED',
          reviewed_at: reviewedAt,
          reviewed_by: currentUser.name,
          review_notes: reviewNotes,
        })
        .eq('id', studentId)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to approve student.' };
      }

      const mapped = mapStudentRow(savedRow);
      const nextStudents = students.map((s) => (s.id === studentId ? mapped : s));
      setStudents(nextStudents);
      writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
      await addLog(
        'APPROVE_STUDENT',
        'STUDENT',
        student.id,
        `Verified student enrollment for ${student.fullName} (${student.rollNumber}, ${student.departmentName})`
      );
      return { success: true };
    }

    const updatedStudent: StudentRecord = {
      ...student,
      status: 'APPROVED',
      reviewedAt,
      reviewedBy: currentUser.name,
      reviewNotes,
    };
    const nextStudents = students.map((s) => (s.id === studentId ? updatedStudent : s));
    setStudents(nextStudents);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
    return { success: true };
  };

  const rejectStudent = async (studentId: string, reason: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const student = students.find((s) => s.id === studentId);
    if (!student) return { success: false, error: 'Student record not found' };

    if (currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId !== student.departmentId) {
      return {
        success: false,
        error: `Permission Denied: As admin for ${currentUser.departmentName}, you cannot reject students from ${student.departmentName}.`,
      };
    }

    const reviewedAt = new Date().toISOString();

    if (adminSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await adminSupabase
        .from('students')
        .update({
          status: 'REJECTED',
          reviewed_at: reviewedAt,
          reviewed_by: currentUser.name,
          review_notes: reason.trim(),
        })
        .eq('id', studentId)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to reject student.' };
      }

      const mapped = mapStudentRow(savedRow);
      const nextStudents = students.map((s) => (s.id === studentId ? mapped : s));
      setStudents(nextStudents);
      writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
      await addLog(
        'REJECT_STUDENT',
        'STUDENT',
        student.id,
        `Rejected student registration for ${student.fullName} (${student.rollNumber}): ${reason.trim()}`
      );
      return { success: true };
    }

    const updatedStudent: StudentRecord = {
      ...student,
      status: 'REJECTED',
      reviewedAt,
      reviewedBy: currentUser.name,
      reviewNotes: reason.trim(),
    };
    const nextStudents = students.map((s) => (s.id === studentId ? updatedStudent : s));
    setStudents(nextStudents);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
    return { success: true };
  };

  const registerStudent = async (input: RegisterStudentInput) => {
    const dept = getDepartmentById(input.departmentId);
    if (!dept) {
      return { success: false, error: 'Invalid department selected.' };
    }

    const newId = `student-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    if (adminSupabase && isSupabaseConfigured) {
      const res = await registerStudentInSupabase({
        id: newId,
        fullName: input.fullName.trim(),
        rollNumber: input.rollNumber.trim().toUpperCase(),
        email: input.email.trim().toLowerCase(),
        password: input.password || 'student123',
        departmentId: dept.id,
        programme: input.programme.trim(),
        currentSemester: String(input.currentSemester),
        batch: input.batch.trim(),
      });

      if (!res.success || !res.student) {
        return { success: false, error: res.error || 'Could not register student.' };
      }

      const nextStudents = [res.student, ...students];
      setStudents(nextStudents);
      writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
      return { success: true, student: res.student };
    }

    const newStudent: StudentRecord = {
      id: newId,
      fullName: input.fullName.trim(),
      rollNumber: input.rollNumber.trim().toUpperCase(),
      email: input.email.trim().toLowerCase(),
      password: input.password || 'student123',
      departmentId: dept.id,
      departmentName: dept.name,
      schoolName: dept.schoolName,
      programme: input.programme.trim(),
      currentSemester: input.currentSemester,
      batch: input.batch.trim(),
      status: 'PENDING',
      registeredAt: new Date().toISOString(),
    };
    const nextStudents = [newStudent, ...students];
    setStudents(nextStudents);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, nextStudents);
    return { success: true, student: newStudent };
  };

  const getScopedStudents = (): StudentRecord[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return students;
    return students.filter((s) => s.departmentId === currentUser.departmentId);
  };

  const getScopedEvents = (): DepartmentEvent[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return events;
    return events.filter(
      (e) =>
        e.authorAdminId === currentUser.id ||
        matchesDepartmentScope(e, currentUser.departmentId || '')
    );
  };

  const getScopedStories = (): DepartmentStory[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return stories;
    return stories.filter((s) => s.departmentId === currentUser.departmentId);
  };

  const getScopedNotices = (): DepartmentNotice[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return notices;
    return notices.filter(
      (n) =>
        n.authorAdminId === currentUser.id ||
        matchesDepartmentScope(n, currentUser.departmentId || '')
    );
  };

  const getScopedJobs = (): AlumniJob[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'SUPER_ADMIN') return jobs;
    return jobs.filter(
      (j) =>
        j.authorAdminId === currentUser.id ||
        j.alumniId === currentUser.id ||
        matchesDepartmentScope(j, currentUser.departmentId || '')
    );
  };

  const addDepartmentEvent = async (input: CreateEventInput) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    if (input.targetDepartmentIds && input.targetDepartmentIds.length === 0) {
      return { success: false, error: 'Please select at least one target department.' };
    }

    const fallbackDeptId =
      currentUser.departmentId || input.departmentId || TEZPUR_UNIVERSITY_DEPARTMENTS[0].id;
    const requestedIds =
      input.targetDepartmentIds ??
      (input.departmentId
        ? [input.departmentId]
        : currentUser.departmentId
          ? [currentUser.departmentId]
          : []);

    if (requestedIds.length === 0) {
      return { success: false, error: 'Department is required for creating an event.' };
    }

    const resolvedTargets = resolveDepartmentTargets(requestedIds, fallbackDeptId);
    const evtId = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (adminSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await adminSupabase
        .from('events')
        .insert({
          id: evtId,
          department_id: resolvedTargets.departmentId === 'ALL' ? null : resolvedTargets.departmentId,
          department_name: resolvedTargets.departmentName,
          target_department_ids: resolvedTargets.targetDepartmentIds,
          author_admin_id: currentUser.id,
          title: input.title.trim(),
          category: input.category,
          category_label: input.categoryLabel || input.category.toUpperCase(),
          date_badge: input.dateBadge.trim(),
          event_time: input.time.trim(),
          location: input.location.trim(),
          description: input.description.trim(),
          button_label: input.buttonLabel.trim() || 'Register Now',
          created_by: currentUser.name,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish event.' };
      }

      const mapped = mapEventRow(inserted);
      const nextEvents = [mapped, ...events];
      setEvents(nextEvents);
      writeCollection(PORTAL_STORAGE_KEYS.EVENTS, nextEvents);
      await addLog(
        'CREATE_EVENT',
        'EVENT',
        mapped.id,
        `Published event "${mapped.title}" for ${mapped.departmentName}`
      );
      return { success: true };
    }

    const newEvent: DepartmentEvent = {
      id: evtId,
      departmentId: resolvedTargets.departmentId,
      departmentName: resolvedTargets.departmentName,
      targetDepartmentIds: resolvedTargets.targetDepartmentIds,
      authorAdminId: currentUser.id,
      title: input.title.trim(),
      category: input.category,
      categoryLabel: input.categoryLabel || input.category.toUpperCase(),
      dateBadge: input.dateBadge.trim(),
      time: input.time.trim(),
      location: input.location.trim(),
      description: input.description.trim(),
      buttonLabel: input.buttonLabel.trim() || 'Register Now',
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name,
      rsvpCount: 0,
    };
    const nextEvents = [newEvent, ...events];
    setEvents(nextEvents);
    writeCollection(PORTAL_STORAGE_KEYS.EVENTS, nextEvents);
    return { success: true };
  };

  const deleteDepartmentEvent = async (eventId: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const target = events.find((e) => e.id === eventId);
    if (!target) return { success: false, error: 'Event not found' };

    const deptId = currentUser.departmentId || '';
    const canDeptAdminManage =
      target.authorAdminId === currentUser.id ||
      target.departmentId === deptId ||
      (target.targetDepartmentIds ?? []).includes(deptId);

    if (currentUser.role === 'DEPT_ADMIN' && !canDeptAdminManage) {
      return {
        success: false,
        error: `Permission Denied: You cannot delete events outside ${currentUser.departmentName}.`,
      };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const { error } = await adminSupabase.from('events').delete().eq('id', eventId);
      if (error) return { success: false, error: error.message };
      await addLog(
        'DELETE_EVENT',
        'EVENT',
        eventId,
        `Removed event "${target.title}" from ${target.departmentName}`
      );
    }

    const nextEvents = events.filter((e) => e.id !== eventId);
    setEvents(nextEvents);
    writeCollection(PORTAL_STORAGE_KEYS.EVENTS, nextEvents);
    return { success: true };
  };

  const addDepartmentStory = async (input: CreateStoryInput) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    let deptId = input.departmentId;
    let deptName = input.departmentName;

    if (currentUser.role === 'DEPT_ADMIN') {
      deptId = currentUser.departmentId;
      deptName = currentUser.departmentName;
    }

    if (!deptId) {
      return { success: false, error: 'Department is required for publishing a story.' };
    }

    const resolvedDept = getDepartmentById(deptId);
    const finalDeptName = deptName || resolvedDept?.name || 'Department Story';
    const storyId = `story-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (adminSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await adminSupabase
        .from('stories')
        .insert({
          id: storyId,
          department_id: deptId,
          department_name: finalDeptName,
          author_admin_id: currentUser.id,
          title: input.title.trim(),
          category: input.category.trim().toUpperCase(),
          author_name: input.authorName.trim(),
          batch: input.batch.trim(),
          designation: input.designation.trim(),
          quote: input.quote.trim(),
          full_story: input.fullStory?.trim() || null,
          image_url: input.imageUrl?.trim() || null,
          created_by: currentUser.name,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish story.' };
      }

      const mapped = mapStoryRow(inserted);
      const nextStories = [mapped, ...stories];
      setStories(nextStories);
      writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
      await addLog(
        'CREATE_STORY',
        'STORY',
        mapped.id,
        `Published story "${mapped.title}" for ${mapped.departmentName}`
      );
      return { success: true };
    }

    const newStory: DepartmentStory = {
      id: storyId,
      departmentId: deptId,
      departmentName: finalDeptName,
      title: input.title.trim(),
      category: input.category.trim().toUpperCase(),
      authorName: input.authorName.trim(),
      batch: input.batch.trim(),
      designation: input.designation.trim(),
      quote: input.quote.trim(),
      fullStory: input.fullStory?.trim(),
      imageUrl: input.imageUrl?.trim(),
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name,
    };
    const nextStories = [newStory, ...stories];
    setStories(nextStories);
    writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
    return { success: true };
  };

  const deleteDepartmentStory = async (storyId: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const target = stories.find((s) => s.id === storyId);
    if (!target) return { success: false, error: 'Story not found' };

    if (currentUser.role === 'DEPT_ADMIN' && currentUser.departmentId !== target.departmentId) {
      return {
        success: false,
        error: `Permission Denied: You cannot delete stories outside ${currentUser.departmentName}.`,
      };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const { error } = await adminSupabase.from('stories').delete().eq('id', storyId);
      if (error) return { success: false, error: error.message };
      await addLog(
        'DELETE_STORY',
        'STORY',
        storyId,
        `Removed story "${target.title}" from ${target.departmentName}`
      );
    }

    const nextStories = stories.filter((s) => s.id !== storyId);
    setStories(nextStories);
    writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
    return { success: true };
  };

  const addDepartmentNotice = async (input: CreateNoticeInput) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    if (input.targetDepartmentIds && input.targetDepartmentIds.length === 0) {
      return { success: false, error: 'Please select at least one target department.' };
    }

    const fallbackDeptId =
      currentUser.departmentId || input.departmentId || TEZPUR_UNIVERSITY_DEPARTMENTS[0].id;
    const requestedIds =
      input.targetDepartmentIds ??
      (input.departmentId
        ? [input.departmentId]
        : currentUser.departmentId
          ? [currentUser.departmentId]
          : []);

    if (requestedIds.length === 0) {
      return { success: false, error: 'Department is required for creating a notice.' };
    }

    const resolvedTargets = resolveDepartmentTargets(requestedIds, fallbackDeptId);
    const noticeId = `notice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const displayDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    if (adminSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await adminSupabase
        .from('notices')
        .insert({
          id: noticeId,
          department_id: resolvedTargets.departmentId === 'ALL' ? null : resolvedTargets.departmentId,
          department_name: resolvedTargets.departmentName,
          target_department_ids: resolvedTargets.targetDepartmentIds,
          author_admin_id: currentUser.id,
          title: input.title.trim(),
          content: input.content.trim(),
          display_date: displayDate,
          is_pinned: !!input.isPinned,
          created_by: currentUser.name,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish notice.' };
      }

      const mapped = mapNoticeRow(inserted);
      const nextNotices = [mapped, ...notices];
      setNotices(nextNotices);
      writeCollection(PORTAL_STORAGE_KEYS.NOTICES, nextNotices);
      await addLog(
        'CREATE_NOTICE',
        'NOTICE',
        mapped.id,
        `Published notice "${mapped.title}" for ${mapped.departmentName}`
      );
      return { success: true };
    }

    const newNotice: DepartmentNotice = {
      id: noticeId,
      departmentId: resolvedTargets.departmentId,
      departmentName: resolvedTargets.departmentName,
      targetDepartmentIds: resolvedTargets.targetDepartmentIds,
      authorAdminId: currentUser.id,
      title: input.title.trim(),
      content: input.content.trim(),
      date: displayDate,
      isPinned: !!input.isPinned,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name,
    };
    const nextNotices = [newNotice, ...notices];
    setNotices(nextNotices);
    writeCollection(PORTAL_STORAGE_KEYS.NOTICES, nextNotices);
    return { success: true };
  };

  const deleteDepartmentNotice = async (noticeId: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const target = notices.find((n) => n.id === noticeId);
    if (!target) return { success: false, error: 'Notice not found' };

    const deptId = currentUser.departmentId || '';
    const canDeptAdminManage =
      target.authorAdminId === currentUser.id ||
      target.departmentId === deptId ||
      (target.targetDepartmentIds ?? []).includes(deptId);

    if (currentUser.role === 'DEPT_ADMIN' && !canDeptAdminManage) {
      return {
        success: false,
        error: `Permission Denied: You cannot delete notices outside ${currentUser.departmentName}.`,
      };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const { error } = await adminSupabase.from('notices').delete().eq('id', noticeId);
      if (error) return { success: false, error: error.message };
      await addLog(
        'DELETE_NOTICE',
        'NOTICE',
        noticeId,
        `Removed notice "${target.title}" from ${target.departmentName}`
      );
    }

    const nextNotices = notices.filter((n) => n.id !== noticeId);
    setNotices(nextNotices);
    writeCollection(PORTAL_STORAGE_KEYS.NOTICES, nextNotices);
    return { success: true };
  };

  const addDepartmentJob = async (input: CreateJobInput) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    if (input.targetDepartmentIds && input.targetDepartmentIds.length === 0) {
      return { success: false, error: 'Please select at least one target department.' };
    }

    const fallbackDeptId =
      currentUser.departmentId || input.departmentId || TEZPUR_UNIVERSITY_DEPARTMENTS[0].id;
    const requestedIds =
      input.targetDepartmentIds ??
      (input.departmentId
        ? [input.departmentId]
        : currentUser.departmentId
          ? [currentUser.departmentId]
          : ['ALL']);

    const resolvedTargets = resolveDepartmentTargets(requestedIds, fallbackDeptId);
    const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const posterName = input.contactName?.trim() || currentUser.name;
    const posterEmail = input.contactEmail?.trim() || currentUser.email;
    const batchLabel =
      input.batch?.trim() ||
      (currentUser.role === 'SUPER_ADMIN'
        ? 'University Placement Cell'
        : `${currentUser.departmentName || 'Dept.'} Office`);

    if (adminSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await adminSupabase
        .from('jobs')
        .insert({
          id: jobId,
          author_admin_id: currentUser.id,
          poster_name: posterName,
          poster_email: posterEmail,
          department_id:
            resolvedTargets.departmentId === 'ALL' ? null : resolvedTargets.departmentId,
          department_name: resolvedTargets.departmentName,
          target_department_ids: resolvedTargets.targetDepartmentIds,
          batch: batchLabel,
          title: input.title.trim(),
          company: input.company.trim(),
          location: input.location.trim(),
          job_type: input.jobType,
          experience_level: input.experienceLevel.trim() || 'Freshers to 2 Years',
          description: input.description.trim(),
          requirements: input.requirements.trim(),
          apply_url_or_email: input.applyUrlOrEmail.trim(),
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish job opening.' };
      }

      const mapped = mapJobRow(inserted);
      const nextJobs = [mapped, ...jobs];
      setJobs(nextJobs);
      writeCollection(PORTAL_STORAGE_KEYS.JOBS, nextJobs);
      await addLog(
        'CREATE_JOB',
        'JOB',
        mapped.id,
        `Published job opening "${mapped.title}" at ${mapped.company} for ${mapped.departmentName}`
      );
      return { success: true };
    }

    const newJob: AlumniJob = {
      id: jobId,
      alumniId: currentUser.id,
      authorAdminId: currentUser.id,
      alumniName: posterName,
      alumniEmail: posterEmail,
      departmentId:
        resolvedTargets.departmentId === 'ALL' ? undefined : resolvedTargets.departmentId,
      departmentName: resolvedTargets.departmentName,
      targetDepartmentIds: resolvedTargets.targetDepartmentIds,
      batch: batchLabel,
      title: input.title.trim(),
      company: input.company.trim(),
      location: input.location.trim(),
      jobType: input.jobType,
      experienceLevel: input.experienceLevel.trim() || 'Freshers to 2 Years',
      description: input.description.trim(),
      requirements: input.requirements.trim(),
      applyUrlOrEmail: input.applyUrlOrEmail.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextJobs = [newJob, ...jobs];
    setJobs(nextJobs);
    writeCollection(PORTAL_STORAGE_KEYS.JOBS, nextJobs);
    return { success: true };
  };

  const deleteAlumniJob = async (jobId: string) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    const target = jobs.find((j) => j.id === jobId);
    if (!target) return { success: false, error: 'Job posting not found' };

    const deptId = currentUser.departmentId || '';
    const canDeptAdminDelete =
      target.authorAdminId === currentUser.id ||
      target.alumniId === currentUser.id ||
      matchesDepartmentScope(target, deptId);

    if (currentUser.role === 'DEPT_ADMIN' && !canDeptAdminDelete) {
      return {
        success: false,
        error: `Permission Denied: You cannot delete job postings outside ${currentUser.departmentName}.`,
      };
    }

    if (adminSupabase && isSupabaseConfigured) {
      const { error } = await adminSupabase.from('jobs').delete().eq('id', jobId);
      if (error) {
        return {
          success: false,
          error:
            error.message ||
            'Permission denied: university-wide alumni postings can only be removed by Super Admin.',
        };
      }
      await addLog(
        'DELETE_JOB',
        'JOB',
        jobId,
        `Removed job posting "${target.title}" (${target.company})`
      );
    }

    const nextJobs = jobs.filter((j) => j.id !== jobId);
    setJobs(nextJobs);
    writeCollection(PORTAL_STORAGE_KEYS.JOBS, nextJobs);
    return { success: true };
  };

  const getScopedStats = () => {
    const scopedList = getScopedAlumni();
    const total = scopedList.length;
    const pending = scopedList.filter((a) => a.status === 'PENDING').length;
    const approved = scopedList.filter((a) => a.status === 'APPROVED').length;
    const rejected = scopedList.filter((a) => a.status === 'REJECTED').length;

    const subAdminsCount = users.filter((u) => u.role === 'DEPT_ADMIN').length;
    const departmentsCount = TEZPUR_UNIVERSITY_DEPARTMENTS.length;
    const eventsCount = getScopedEvents().length;
    const storiesCount = getScopedStories().length;
    const jobsCount = getScopedJobs().length;

    const scopedStudents = getScopedStudents();
    const studentsCount = scopedStudents.length;
    const pendingStudentsCount = scopedStudents.filter((s) => s.status === 'PENDING').length;

    return {
      total,
      pending,
      approved,
      rejected,
      subAdminsCount,
      departmentsCount,
      eventsCount,
      storiesCount,
      jobsCount,
      studentsCount,
      pendingStudentsCount,
    };
  };

  return (
    <AdminStoreContext.Provider
      value={{
        currentUser,
        users,
        alumni,
        students,
        events,
        stories,
        notices,
        jobs,
        eventRsvps,
        mentorshipBookings,
        logs,
        login,
        logout,
        changePassword,
        resetSubAdminPassword,
        createSubAdmin,
        toggleSubAdminStatus,
        deleteSubAdmin,
        approveAlumni,
        rejectAlumni,
        approveStudent,
        rejectStudent,
        registerStudent,
        getScopedAlumni,
        getScopedStudents,
        getScopedEvents,
        getScopedStories,
        getScopedNotices,
        getScopedJobs,
        addDepartmentEvent,
        deleteDepartmentEvent,
        addDepartmentStory,
        deleteDepartmentStory,
        addDepartmentNotice,
        deleteDepartmentNotice,
        addDepartmentJob,
        deleteAlumniJob,
        getScopedStats,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
};

export const useAdminStore = () => {
  const context = useContext(AdminStoreContext);
  if (!context) {
    throw new Error('useAdminStore must be used within an AdminStoreProvider');
  }
  return context;
};

export default useAdminStore;
