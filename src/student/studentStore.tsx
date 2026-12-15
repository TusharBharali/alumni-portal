import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  StudentRecord,
  DepartmentEvent,
  DepartmentStory,
  DepartmentNotice,
  AlumniJob,
  AlumniRecord,
  EventRSVP,
  MentorshipBooking,
  JobApplication,
} from '../admin/types';
import { getDepartmentById } from '../admin/departmentsData';
import { alumniSupabase, isSupabaseConfigured, studentSupabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  appendAuditLog,
  matchesDepartmentScope,
  readCollection,
  readSessionItem,
  subscribePortalStorage,
  writeCollection,
  writeSessionItem,
} from '../shared/portalStorage';
import {
  mapAlumniDirectoryRow,
  mapAlumniRow,
  mapEventRow,
  mapEventRsvpRow,
  mapJobApplicationRow,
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

export interface StudentRegistrationInput {
  fullName: string;
  rollNumber: string;
  email: string;
  password?: string;
  departmentId: string;
  programme: string;
  currentSemester: string;
  batch: string;
}

export interface BookMentorshipInput {
  alumniId: string;
  topic: string;
  preferredDate: string;
  message: string;
}

export interface RequestJobReferralInput {
  jobId: string;
  note: string;
}

export interface UpdateProfileInput {
  fullName: string;
  email: string;
  programme: string;
  currentSemester: string;
  batch: string;
}

export interface EventRegistrationDetails {
  studentEmail?: string;
  studentPhone?: string;
  attendanceMode?: 'Online' | 'In-Person';
  focusArea?: string;
  portfolioOrResumeUrl?: string;
  questionsOrNotes?: string;
}

interface StudentStoreContextType {
  currentStudent: StudentRecord | null;
  events: DepartmentEvent[];
  stories: DepartmentStory[];
  notices: DepartmentNotice[];
  jobs: AlumniJob[];
  alumniMentors: AlumniRecord[];
  rsvps: EventRSVP[];
  mentorshipBookings: MentorshipBooking[];
  jobApplications: JobApplication[];
  login: (identifier: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  registerStudent: (input: StudentRegistrationInput) => Promise<{
    success: boolean;
    error?: string;
    student?: StudentRecord;
  }>;
  updateProfile: (input: UpdateProfileInput) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  rsvpEvent: (
    eventId: string,
    details?: EventRegistrationDetails
  ) => Promise<{ success: boolean; error?: string }>;
  cancelRsvp: (eventId: string) => Promise<{ success: boolean; error?: string }>;
  isRsvpd: (eventId: string) => boolean;
  getMyRsvp: (eventId: string) => EventRSVP | undefined;
  getEventRsvpCount: (eventId: string) => number;
  getEventsForStudent: (departmentIdFilter?: string) => DepartmentEvent[];
  bookMentorship: (input: BookMentorshipInput) => Promise<{ success: boolean; error?: string }>;
  requestJobReferral: (
    input: RequestJobReferralInput
  ) => Promise<{ success: boolean; error?: string }>;
  hasRequestedReferral: (jobId: string) => JobApplication | undefined;
}

const StudentStoreContext = createContext<StudentStoreContextType | undefined>(undefined);

export const StudentStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStudent, setCurrentStudent] = useState<StudentRecord | null>(() =>
    readSessionItem<StudentRecord>(PORTAL_STORAGE_KEYS.CURRENT_STUDENT)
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

  const [alumniList, setAlumniList] = useState<AlumniRecord[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni)
  );

  const [rsvps, setRsvps] = useState<EventRSVP[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps)
  );

  const [mentorshipBookings, setMentorshipBookings] = useState<MentorshipBooking[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
  );

  const [jobApplications, setJobApplications] = useState<JobApplication[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, SEED_DEFAULTS.jobApplications)
  );

  useEffect(() => {
    writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_STUDENT, currentStudent);
  }, [currentStudent]);

  const loadFromSupabase = useCallback(async (activeStudent: StudentRecord | null) => {
    if (!studentSupabase || !isSupabaseConfigured) return;

    try {
      const [eventsRes, storiesRes, noticesRes, jobsRes] = await Promise.all([
        studentSupabase.from('events').select('*').order('created_at', { ascending: false }),
        studentSupabase.from('stories').select('*').order('created_at', { ascending: false }),
        studentSupabase.from('notices').select('*').order('created_at', { ascending: false }),
        studentSupabase.from('jobs').select('*').order('created_at', { ascending: false }),
      ]);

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

      if (activeStudent) {
        const [alumniRes, rsvpRes, bookingRes, appRes] = await Promise.all([
          studentSupabase.from('alumni').select('*').eq('status', 'APPROVED'),
          studentSupabase
            .from('event_rsvps')
            .select('*')
            .eq('student_id', activeStudent.id)
            .order('created_at', { ascending: false }),
          studentSupabase
            .from('mentorship_bookings')
            .select('*')
            .eq('student_id', activeStudent.id)
            .order('created_at', { ascending: false }),
          studentSupabase
            .from('job_applications')
            .select('*')
            .eq('student_id', activeStudent.id)
            .order('created_at', { ascending: false }),
        ]);

        if (alumniRes.data && !alumniRes.error) {
          setAlumniList(alumniRes.data.map(mapAlumniRow));
        }

        if (rsvpRes.data && !rsvpRes.error) {
          const mappedRsvps = rsvpRes.data.map(mapEventRsvpRow);
          setRsvps(mappedRsvps);
          writeCollection(PORTAL_STORAGE_KEYS.RSVPS, mappedRsvps);
        }

        if (bookingRes.data && !bookingRes.error) {
          setMentorshipBookings(bookingRes.data.map(mapMentorshipBookingRow));
        }

        if (appRes.data && !appRes.error) {
          setJobApplications(appRes.data.map(mapJobApplicationRow));
        }
      } else {
        const dirRes = await studentSupabase.from('alumni_directory').select('*');
        if (dirRes.data && !dirRes.error) {
          setAlumniList(dirRes.data.map(mapAlumniDirectoryRow));
        }
      }
    } catch {
      // Keep cached collections when offline
    }
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      if (!studentSupabase || !isSupabaseConfigured) return;

      try {
        const {
          data: { session },
        } = await studentSupabase.auth.getSession();

        if (!session?.user) {
          if (active) {
            if (currentStudent) setCurrentStudent(null);
            await loadFromSupabase(null);
          }
          return;
        }

        const { data: studentRow } = await studentSupabase
          .from('students')
          .select('*')
          .eq('auth_uid', session.user.id)
          .maybeSingle();

        if (!active) return;

        if (studentRow && studentRow.status === 'APPROVED') {
          const mappedStudent = mapStudentRow(studentRow);
          setCurrentStudent(mappedStudent);
          await loadFromSupabase(mappedStudent);
        } else {
          await studentSupabase.auth.signOut();
          setCurrentStudent(null);
          await loadFromSupabase(null);
        }
      } catch {
        // Fallback silently on network error
      }
    };

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, [loadFromSupabase]);

  const reloadFromStorage = useCallback(() => {
    const latestStudents = readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students);
    setStudents(latestStudents);
    setEvents(readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events));
    setStories(readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories));
    setNotices(readCollection(PORTAL_STORAGE_KEYS.NOTICES, SEED_DEFAULTS.notices));
    setJobs(readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs));
    setAlumniList(readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni));
    setRsvps(readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps));
    setMentorshipBookings(
      readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
    );
    setJobApplications(
      readCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, SEED_DEFAULTS.jobApplications)
    );
  }, []);

  useEffect(() => {
    return subscribePortalStorage(
      [
        PORTAL_STORAGE_KEYS.STUDENTS,
        PORTAL_STORAGE_KEYS.EVENTS,
        PORTAL_STORAGE_KEYS.STORIES,
        PORTAL_STORAGE_KEYS.NOTICES,
        PORTAL_STORAGE_KEYS.JOBS,
        PORTAL_STORAGE_KEYS.ALUMNI,
        PORTAL_STORAGE_KEYS.RSVPS,
        PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS,
        PORTAL_STORAGE_KEYS.JOB_APPLICATIONS,
      ],
      reloadFromStorage
    );
  }, [reloadFromStorage]);

  const alumniMentors = alumniList.filter((a) => a.status === 'APPROVED');

  const login = async (identifier: string, password = 'student123') => {
    if (studentSupabase && isSupabaseConfigured) {
      const authRes = await invokePortalAuth<Database['public']['Tables']['students']['Row']>({
        action: 'login',
        portal: 'student',
        identifier,
        password,
      });

      if (!authRes.success || !authRes.session || !authRes.record) {
        return {
          success: false,
          error: authRes.error || 'Authentication failed. Please check your credentials.',
        };
      }

      await studentSupabase.auth.setSession({
        access_token: authRes.session.access_token,
        refresh_token: authRes.session.refresh_token,
      });

      const mappedStudent = mapStudentRow(authRes.record);
      writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_ALUMNI, null);
      if (alumniSupabase) void alumniSupabase.auth.signOut();
      setCurrentStudent(mappedStudent);
      await loadFromSupabase(mappedStudent);
      return { success: true };
    }

    // Local fallback when Supabase env is unconfigured
    const cleanId = identifier.trim().toLowerCase();
    const currentList = readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students);
    setStudents(currentList);

    const found = currentList.find(
      (s) =>
        s.rollNumber.trim().toLowerCase() === cleanId ||
        s.email.trim().toLowerCase() === cleanId
    );

    if (!found) {
      return {
        success: false,
        error: `No registered student record found for "${identifier}". Please check your Roll Number or submit registration below.`,
      };
    }
    if (found.status === 'PENDING') {
      return {
        success: false,
        error: `Account Pending Verification: Your registration is currently awaiting verification by the ${found.departmentName} administrator.`,
      };
    }
    if (found.status === 'REJECTED') {
      return {
        success: false,
        error: `Account Rejected: ${found.reviewNotes || 'Registration could not be verified by department records.'}`,
      };
    }
    if (password !== (found.password || 'student123')) {
      return { success: false, error: 'Incorrect password.' };
    }

    writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_ALUMNI, null);
    if (alumniSupabase) void alumniSupabase.auth.signOut();
    setCurrentStudent(found);
    return { success: true };
  };

  const logout = async () => {
    if (currentStudent) {
      await writeSupabaseAuditLog(studentSupabase, {
        actorId: currentStudent.id,
        actorName: currentStudent.fullName,
        actorRole: 'STUDENT',
        action: 'LOGOUT',
        targetType: 'AUTH',
        targetId: currentStudent.id,
        details: `Student ${currentStudent.fullName} (${currentStudent.rollNumber}) signed out`,
      });
    }
    if (studentSupabase && isSupabaseConfigured) {
      await studentSupabase.auth.signOut();
    }
    setCurrentStudent(null);
  };

  const registerStudent = async (input: StudentRegistrationInput) => {
    const cleanRoll = input.rollNumber.trim().toUpperCase();
    const cleanEmail = input.email.trim().toLowerCase();
    const dept = getDepartmentById(input.departmentId);
    if (!dept) {
      return { success: false, error: 'Invalid department selected.' };
    }

    const generatedId = `student-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    if (studentSupabase && isSupabaseConfigured) {
      const remote = await registerStudentInSupabase({
        id: generatedId,
        fullName: input.fullName.trim(),
        rollNumber: cleanRoll,
        email: cleanEmail,
        password: input.password?.trim() || 'student123',
        departmentId: dept.id,
        programme: input.programme.trim(),
        currentSemester: input.currentSemester.trim(),
        batch: input.batch.trim(),
      });

      if (!remote.success || !remote.student) {
        return { success: false, error: remote.error || 'Registration failed.' };
      }

      const latestStudents = readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students);
      const updated = [remote.student, ...latestStudents.filter((s) => s.id !== remote.student!.id)];
      setStudents(updated);
      writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, updated);
      return { success: true, student: remote.student };
    }

    const latestStudents = readCollection(PORTAL_STORAGE_KEYS.STUDENTS, SEED_DEFAULTS.students);
    const existing = latestStudents.find(
      (s) => s.rollNumber.trim().toUpperCase() === cleanRoll || s.email.trim().toLowerCase() === cleanEmail
    );

    if (existing) {
      return {
        success: false,
        error: `Student with Roll Number ${cleanRoll} or Email ${cleanEmail} is already registered (Status: ${existing.status}).`,
      };
    }

    const newRecord: StudentRecord = {
      id: generatedId,
      fullName: input.fullName.trim(),
      rollNumber: cleanRoll,
      email: cleanEmail,
      password: input.password?.trim() || 'student123',
      departmentId: dept.id,
      departmentName: dept.name,
      schoolName: dept.schoolName,
      programme: input.programme.trim(),
      currentSemester: input.currentSemester.trim(),
      batch: input.batch.trim(),
      status: 'PENDING',
      registeredAt: new Date().toISOString(),
    };

    const updated = [newRecord, ...latestStudents];
    setStudents(updated);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, updated);
    appendAuditLog({
      actorId: newRecord.id,
      actorName: newRecord.fullName,
      actorRole: 'STUDENT',
      action: 'REGISTER_STUDENT',
      targetType: 'STUDENT',
      targetId: newRecord.id,
      details: `Submitted student registration for ${newRecord.rollNumber} (${newRecord.departmentName})`,
    });

    return { success: true, student: newRecord };
  };

  const rsvpEvent = async (eventId: string, details?: EventRegistrationDetails) => {
    if (!currentStudent) {
      return { success: false, error: 'Please sign in to register for this event.' };
    }

    const already = rsvps.some((r) => r.eventId === eventId && r.studentId === currentStudent.id);
    if (already) {
      return { success: false, error: 'You are already registered for this event.' };
    }

    const newRsvp: EventRSVP = {
      id: `rsvp-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      eventId,
      studentId: currentStudent.id,
      studentRoll: currentStudent.rollNumber,
      studentName: currentStudent.fullName,
      studentEmail: details?.studentEmail?.trim() || currentStudent.email,
      studentPhone: details?.studentPhone?.trim() || undefined,
      departmentName: currentStudent.departmentName,
      programme: currentStudent.programme,
      attendanceMode: details?.attendanceMode || undefined,
      focusArea: details?.focusArea?.trim() || undefined,
      portfolioOrResumeUrl: details?.portfolioOrResumeUrl?.trim() || undefined,
      questionsOrNotes: details?.questionsOrNotes?.trim() || undefined,
      timestamp: new Date().toISOString(),
    };

    if (studentSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await studentSupabase
        .from('event_rsvps')
        .insert({
          id: newRsvp.id,
          event_id: newRsvp.eventId,
          student_id: newRsvp.studentId,
          student_roll: newRsvp.studentRoll,
          student_name: newRsvp.studentName,
          student_email: newRsvp.studentEmail || null,
          student_phone: newRsvp.studentPhone || null,
          department_name: newRsvp.departmentName || null,
          programme: newRsvp.programme || null,
          attendance_mode: newRsvp.attendanceMode || null,
          focus_area: newRsvp.focusArea || null,
          portfolio_or_resume_url: newRsvp.portfolioOrResumeUrl || null,
          questions_or_notes: newRsvp.questionsOrNotes || null,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Could not submit RSVP to database.' };
      }

      const evt = events.find((e) => e.id === eventId);
      await writeSupabaseAuditLog(studentSupabase, {
        actorId: currentStudent.id,
        actorName: currentStudent.fullName,
        actorRole: 'STUDENT',
        action: 'RSVP_EVENT',
        targetType: 'RSVP',
        targetId: eventId,
        details: `${currentStudent.fullName} (${currentStudent.rollNumber}) registered for "${evt?.title || eventId}"`,
      });

      const mapped = mapEventRsvpRow(inserted);
      const updatedRsvps = [mapped, ...rsvps];
      setRsvps(updatedRsvps);
      writeCollection(PORTAL_STORAGE_KEYS.RSVPS, updatedRsvps);
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, rsvpCount: (e.rsvpCount ?? 0) + 1 } : e))
      );
      return { success: true };
    }

    const updated = [newRsvp, ...rsvps];
    setRsvps(updated);
    writeCollection(PORTAL_STORAGE_KEYS.RSVPS, updated);
    return { success: true };
  };

  const cancelRsvp = async (eventId: string) => {
    if (!currentStudent) {
      return { success: false, error: 'Please sign in first.' };
    }

    if (studentSupabase && isSupabaseConfigured) {
      const { error } = await studentSupabase
        .from('event_rsvps')
        .delete()
        .match({ event_id: eventId, student_id: currentStudent.id });

      if (error) {
        return { success: false, error: error.message };
      }
    }

    const updated = rsvps.filter(
      (r) => !(r.eventId === eventId && r.studentId === currentStudent.id)
    );
    setRsvps(updated);
    writeCollection(PORTAL_STORAGE_KEYS.RSVPS, updated);
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId ? { ...e, rsvpCount: Math.max(0, (e.rsvpCount ?? 1) - 1) } : e
      )
    );
    return { success: true };
  };

  const isRsvpd = (eventId: string) => {
    if (!currentStudent) return false;
    return rsvps.some((r) => r.eventId === eventId && r.studentId === currentStudent.id);
  };

  const getMyRsvp = (eventId: string) => {
    if (!currentStudent) return undefined;
    return rsvps.find((r) => r.eventId === eventId && r.studentId === currentStudent.id);
  };

  const getEventRsvpCount = (eventId: string) => {
    const evt = events.find((e) => e.id === eventId);
    if (evt && typeof evt.rsvpCount === 'number') {
      return evt.rsvpCount;
    }
    return rsvps.filter((r) => r.eventId === eventId).length;
  };

  const getEventsForStudent = (departmentIdFilter?: string): DepartmentEvent[] => {
    if (!currentStudent) return events;
    const filterId = departmentIdFilter || currentStudent.departmentId;
    if (filterId === 'ALL') return events;
    return events.filter((e) => matchesDepartmentScope(e, filterId));
  };

  const bookMentorship = async (input: BookMentorshipInput) => {
    if (!currentStudent) {
      return { success: false, error: 'Please sign in to request mentorship.' };
    }

    const mentor = alumniMentors.find((a) => a.id === input.alumniId);
    if (!mentor) {
      return { success: false, error: 'Selected alumnus mentor could not be found.' };
    }

    if (!input.message.trim() || !input.preferredDate.trim()) {
      return { success: false, error: 'Please provide your preferred time and introduction message.' };
    }

    const newId = `mentor-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    if (studentSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await studentSupabase
        .from('mentorship_bookings')
        .insert({
          id: newId,
          alumni_id: mentor.id,
          alumni_name: mentor.fullName,
          student_id: currentStudent.id,
          student_name: currentStudent.fullName,
          student_email: currentStudent.email,
          student_roll: currentStudent.rollNumber,
          department_id: currentStudent.departmentId,
          department_name: currentStudent.departmentName,
          topic: input.topic.trim() || 'Career Guidance',
          message: input.message.trim(),
          preferred_date: input.preferredDate.trim(),
          status: 'PENDING',
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to book mentorship.' };
      }

      await writeSupabaseAuditLog(studentSupabase, {
        actorId: currentStudent.id,
        actorName: currentStudent.fullName,
        actorRole: 'STUDENT',
        action: 'BOOK_MENTORSHIP',
        targetType: 'MENTORSHIP',
        targetId: inserted.id,
        details: `${currentStudent.fullName} (${currentStudent.rollNumber}) requested mentorship from ${mentor.fullName}`,
      });

      const updated = [mapMentorshipBookingRow(inserted), ...mentorshipBookings];
      setMentorshipBookings(updated);
      writeCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, updated);
      return { success: true };
    }

    const newBooking: MentorshipBooking = {
      id: newId,
      alumniId: mentor.id,
      alumniName: mentor.fullName,
      studentId: currentStudent.id,
      studentName: currentStudent.fullName,
      studentEmail: currentStudent.email,
      studentRoll: currentStudent.rollNumber,
      departmentId: currentStudent.departmentId,
      departmentName: currentStudent.departmentName,
      topic: input.topic.trim() || 'Career Guidance',
      message: input.message.trim(),
      preferredDate: input.preferredDate.trim(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    const updated = [newBooking, ...mentorshipBookings];
    setMentorshipBookings(updated);
    writeCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, updated);
    return { success: true };
  };

  const requestJobReferral = async (input: RequestJobReferralInput) => {
    if (!currentStudent) {
      return { success: false, error: 'Please sign in to submit a referral request.' };
    }

    const job = jobs.find((j) => j.id === input.jobId);
    if (!job) {
      return { success: false, error: 'Job posting not found.' };
    }

    const already = jobApplications.some(
      (a) => a.jobId === job.id && a.studentId === currentStudent.id
    );
    if (already) {
      return { success: false, error: 'You have already submitted a referral request for this role.' };
    }

    const appId = `jobapp-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const noteText = input.note.trim() || `Interested in ${job.title} at ${job.company}.`;

    if (studentSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await studentSupabase
        .from('job_applications')
        .insert({
          id: appId,
          job_id: job.id,
          student_id: currentStudent.id,
          job_title: job.title,
          company: job.company,
          alumni_id: job.alumniId,
          student_name: currentStudent.fullName,
          student_roll: currentStudent.rollNumber,
          student_email: currentStudent.email,
          department_name: currentStudent.departmentName,
          programme: currentStudent.programme,
          note: noteText,
          status: 'PENDING',
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to submit referral request.' };
      }

      await writeSupabaseAuditLog(studentSupabase, {
        actorId: currentStudent.id,
        actorName: currentStudent.fullName,
        actorRole: 'STUDENT',
        action: 'REQUEST_REFERRAL',
        targetType: 'REFERRAL',
        targetId: inserted.id,
        details: `${currentStudent.fullName} (${currentStudent.rollNumber}) requested referral for "${job.title}"`,
      });

      const updated = [mapJobApplicationRow(inserted), ...jobApplications];
      setJobApplications(updated);
      writeCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, updated);
      return { success: true };
    }

    const newApp: JobApplication = {
      id: appId,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      alumniId: job.alumniId,
      studentId: currentStudent.id,
      studentName: currentStudent.fullName,
      studentRoll: currentStudent.rollNumber,
      studentEmail: currentStudent.email,
      departmentName: currentStudent.departmentName,
      programme: currentStudent.programme,
      note: noteText,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    const updated = [newApp, ...jobApplications];
    setJobApplications(updated);
    writeCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, updated);
    return { success: true };
  };

  const hasRequestedReferral = (jobId: string) => {
    if (!currentStudent) return undefined;
    return jobApplications.find((a) => a.jobId === jobId && a.studentId === currentStudent.id);
  };

  const updateProfile = async (input: UpdateProfileInput) => {
    if (!currentStudent) return { success: false, error: 'Not logged in' };

    const updatedFields = {
      full_name: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      programme: input.programme.trim(),
      current_semester: input.currentSemester.trim(),
      batch: input.batch.trim(),
    };

    if (studentSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await studentSupabase
        .from('students')
        .update(updatedFields)
        .eq('id', currentStudent.id)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Could not update profile.' };
      }

      if (updatedFields.email !== currentStudent.email) {
        await studentSupabase.auth.updateUser({ email: updatedFields.email });
      }

      const mapped = mapStudentRow(savedRow);
      setCurrentStudent(mapped);
      const updatedList = students.map((s) => (s.id === currentStudent.id ? mapped : s));
      setStudents(updatedList);
      writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, updatedList);
      return { success: true };
    }

    const updated: StudentRecord = {
      ...currentStudent,
      fullName: updatedFields.full_name,
      email: updatedFields.email,
      programme: updatedFields.programme,
      currentSemester: updatedFields.current_semester,
      batch: updatedFields.batch,
    };
    const updatedList = students.map((s) => (s.id === currentStudent.id ? updated : s));
    setCurrentStudent(updated);
    setStudents(updatedList);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, updatedList);
    return { success: true };
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!currentStudent) return { success: false, error: 'Not logged in' };

    if (!newPassword || newPassword.trim().length < 6) {
      return { success: false, error: 'New password must be at least 6 characters.' };
    }

    if (studentSupabase && isSupabaseConfigured) {
      const verify = await studentSupabase.auth.signInWithPassword({
        email: currentStudent.email,
        password: currentPassword,
      });
      if (verify.error) {
        return { success: false, error: 'Current password does not match.' };
      }

      const { error } = await studentSupabase.auth.updateUser({
        password: newPassword.trim(),
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    }

    const expected = currentStudent.password || 'student123';
    if (currentPassword !== expected) {
      return { success: false, error: 'Current password does not match.' };
    }

    const updated: StudentRecord = { ...currentStudent, password: newPassword.trim() };
    const updatedList = students.map((s) => (s.id === currentStudent.id ? updated : s));
    setCurrentStudent(updated);
    setStudents(updatedList);
    writeCollection(PORTAL_STORAGE_KEYS.STUDENTS, updatedList);
    return { success: true };
  };

  return (
    <StudentStoreContext.Provider
      value={{
        currentStudent,
        events,
        stories,
        notices,
        jobs,
        alumniMentors,
        rsvps,
        mentorshipBookings,
        jobApplications,
        login,
        logout,
        registerStudent,
        updateProfile,
        updatePassword,
        rsvpEvent,
        cancelRsvp,
        isRsvpd,
        getMyRsvp,
        getEventRsvpCount,
        getEventsForStudent,
        bookMentorship,
        requestJobReferral,
        hasRequestedReferral,
      }}
    >
      {children}
    </StudentStoreContext.Provider>
  );
};

export const useStudentStore = () => {
  const context = useContext(StudentStoreContext);
  if (!context) {
    throw new Error('useStudentStore must be used within a StudentStoreProvider');
  }
  return context;
};

export default useStudentStore;
