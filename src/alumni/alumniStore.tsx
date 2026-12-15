import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AlumniRecord,
  DepartmentEvent,
  DepartmentStory,
  DepartmentNotice,
  AlumniJob,
  MentorshipBooking,
  EventRSVP,
  JobApplication,
} from '../admin/types';
import { alumniSupabase, isSupabaseConfigured, studentSupabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  appendAuditLog,
  readCollection,
  readSessionItem,
  resolveDepartmentTargets,
  subscribePortalStorage,
  writeCollection,
  writeSessionItem,
} from '../shared/portalStorage';
import {
  mapAlumniRow,
  mapEventRow,
  mapEventRsvpRow,
  mapJobApplicationRow,
  mapJobRow,
  mapMentorshipBookingRow,
  mapNoticeRow,
  mapStoryRow,
} from '../shared/supabaseMappers';
import { invokePortalAuth, writeSupabaseAuditLog } from '../shared/supabasePortal';

interface AlumniStoreContextType {
  currentAlumni: AlumniRecord | null;
  alumniList: AlumniRecord[];
  events: DepartmentEvent[];
  stories: DepartmentStory[];
  notices: DepartmentNotice[];
  jobs: AlumniJob[];
  mentorshipBookings: MentorshipBooking[];
  eventRsvps: EventRSVP[];
  jobApplications: JobApplication[];
  login: (emailOrId: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<AlumniRecord>) => Promise<{ success: boolean; error?: string }>;
  changePassword: (
    oldPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  shareStory: (input: {
    title: string;
    category: string;
    quote: string;
    fullStory: string;
    advice?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  deleteStory: (storyId: string) => Promise<{ success: boolean; error?: string }>;
  proposeEvent: (input: {
    title: string;
    category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
    dateBadge: string;
    time: string;
    location: string;
    description: string;
    buttonLabel?: string;
    targetDepartmentIds?: string[];
  }) => Promise<{ success: boolean; error?: string }>;
  deleteEvent: (eventId: string) => Promise<{ success: boolean; error?: string }>;
  postJob: (input: {
    title: string;
    company: string;
    location: string;
    jobType: 'Full-time' | 'Internship' | 'Contract' | 'Remote';
    experienceLevel: string;
    description: string;
    requirements: string;
    applyUrlOrEmail: string;
    departmentId?: string;
    targetDepartmentIds?: string[];
  }) => Promise<{ success: boolean; error?: string }>;
  deleteJob: (jobId: string) => Promise<{ success: boolean; error?: string }>;
  updateMentorshipOffer: (input: {
    mentoringAvailable: boolean;
    mentoringTopics: string[];
    mentoringNote: string;
  }) => Promise<{ success: boolean; error?: string }>;
  respondToBooking: (bookingId: string, status: 'ACCEPTED' | 'COMPLETED') => Promise<void>;
  respondToJobApplication: (applicationId: string, status: 'REFERRED' | 'REVIEWED') => Promise<void>;
}

const AlumniStoreContext = createContext<AlumniStoreContextType | undefined>(undefined);

export const AlumniStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentAlumni, setCurrentAlumni] = useState<AlumniRecord | null>(() =>
    readSessionItem<AlumniRecord>(PORTAL_STORAGE_KEYS.CURRENT_ALUMNI)
  );

  const [alumniList, setAlumniList] = useState<AlumniRecord[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni)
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

  const [mentorshipBookings, setMentorshipBookings] = useState<MentorshipBooking[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
  );

  const [eventRsvps, setEventRsvps] = useState<EventRSVP[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps)
  );

  const [jobApplications, setJobApplications] = useState<JobApplication[]>(() =>
    readCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, SEED_DEFAULTS.jobApplications)
  );

  useEffect(() => {
    writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_ALUMNI, currentAlumni);
  }, [currentAlumni]);

  const loadFromSupabase = useCallback(async (activeAlum: AlumniRecord | null) => {
    if (!alumniSupabase || !isSupabaseConfigured || !activeAlum) return;

    try {
      const [alumniRes, eventsRes, storiesRes, noticesRes, jobsRes, bookingsRes, rsvpsRes, appsRes] =
        await Promise.all([
          alumniSupabase.from('alumni').select('*').eq('status', 'APPROVED'),
          alumniSupabase.from('events').select('*').order('created_at', { ascending: false }),
          alumniSupabase.from('stories').select('*').order('created_at', { ascending: false }),
          alumniSupabase.from('notices').select('*').order('created_at', { ascending: false }),
          alumniSupabase.from('jobs').select('*').order('created_at', { ascending: false }),
          alumniSupabase
            .from('mentorship_bookings')
            .select('*')
            .eq('alumni_id', activeAlum.id)
            .order('created_at', { ascending: false }),
          alumniSupabase
            .from('event_rsvps')
            .select('*')
            .order('created_at', { ascending: false }),
          alumniSupabase
            .from('job_applications')
            .select('*')
            .order('created_at', { ascending: false }),
        ]);

      if (alumniRes.data && !alumniRes.error) {
        setAlumniList(alumniRes.data.map(mapAlumniRow));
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

      if (bookingsRes.data && !bookingsRes.error) {
        setMentorshipBookings(bookingsRes.data.map(mapMentorshipBookingRow));
      }

      if (rsvpsRes.data && !rsvpsRes.error) {
        setEventRsvps(rsvpsRes.data.map(mapEventRsvpRow));
      }

      if (appsRes.data && !appsRes.error) {
        setJobApplications(appsRes.data.map(mapJobApplicationRow));
      }
    } catch {
      // Keep cached collections when offline
    }
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      if (!alumniSupabase || !isSupabaseConfigured) return;

      try {
        const {
          data: { session },
        } = await alumniSupabase.auth.getSession();

        if (!session?.user) {
          if (active && currentAlumni) {
            setCurrentAlumni(null);
          }
          return;
        }

        const { data: alumRow } = await alumniSupabase
          .from('alumni')
          .select('*')
          .eq('auth_uid', session.user.id)
          .maybeSingle();

        if (!active) return;

        if (alumRow && alumRow.status === 'APPROVED') {
          const mappedAlum = mapAlumniRow(alumRow);
          setCurrentAlumni(mappedAlum);
          await loadFromSupabase(mappedAlum);
        } else {
          await alumniSupabase.auth.signOut();
          setCurrentAlumni(null);
        }
      } catch {
        // Keep session fallback offline
      }
    };

    void bootstrapSession();
    return () => {
      active = false;
    };
  }, [loadFromSupabase]);

  const reloadFromStorage = useCallback(() => {
    setAlumniList(readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni));
    setEvents(readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events));
    setStories(readCollection(PORTAL_STORAGE_KEYS.STORIES, SEED_DEFAULTS.stories));
    setNotices(readCollection(PORTAL_STORAGE_KEYS.NOTICES, SEED_DEFAULTS.notices));
    setJobs(readCollection(PORTAL_STORAGE_KEYS.JOBS, SEED_DEFAULTS.jobs));
    setMentorshipBookings(
      readCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, SEED_DEFAULTS.mentorshipBookings)
    );
    setEventRsvps(readCollection(PORTAL_STORAGE_KEYS.RSVPS, SEED_DEFAULTS.rsvps));
    setJobApplications(
      readCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, SEED_DEFAULTS.jobApplications)
    );
  }, []);

  useEffect(() => {
    return subscribePortalStorage(
      [
        PORTAL_STORAGE_KEYS.ALUMNI,
        PORTAL_STORAGE_KEYS.EVENTS,
        PORTAL_STORAGE_KEYS.STORIES,
        PORTAL_STORAGE_KEYS.NOTICES,
        PORTAL_STORAGE_KEYS.JOBS,
        PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS,
        PORTAL_STORAGE_KEYS.RSVPS,
        PORTAL_STORAGE_KEYS.JOB_APPLICATIONS,
      ],
      reloadFromStorage
    );
  }, [reloadFromStorage]);

  const logActivity = async (
    action: string,
    targetType: Parameters<typeof appendAuditLog>[0]['targetType'],
    targetId: string,
    details: string,
    actor: AlumniRecord | null = currentAlumni
  ) => {
    if (!actor) return;
    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: 'ALUMNI',
      action,
      targetType,
      targetId,
      details,
    });
    await writeSupabaseAuditLog(alumniSupabase, {
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: 'ALUMNI',
      action,
      targetType,
      targetId,
      details,
    });
  };

  const login = async (emailOrId: string, password: string) => {
    if (alumniSupabase && isSupabaseConfigured) {
      const authRes = await invokePortalAuth<Database['public']['Tables']['alumni']['Row']>({
        action: 'login',
        portal: 'alumni',
        identifier: emailOrId,
        password,
      });

      if (!authRes.success || !authRes.session || !authRes.record) {
        return {
          success: false,
          error: authRes.error || 'Authentication failed. Please check your credentials.',
        };
      }

      await alumniSupabase.auth.setSession({
        access_token: authRes.session.access_token,
        refresh_token: authRes.session.refresh_token,
      });

      const mappedAlum = mapAlumniRow(authRes.record);
      writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_STUDENT, null);
      if (studentSupabase) void studentSupabase.auth.signOut();
      setCurrentAlumni(mappedAlum);
      await loadFromSupabase(mappedAlum);
      return { success: true };
    }

    const term = emailOrId.trim().toLowerCase();
    const latestList = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
    const record = latestList.find(
      (a) => a.email.toLowerCase() === term || (a.dashboardId && a.dashboardId.toLowerCase() === term)
    );

    if (!record) {
      return { success: false, error: 'No alumni profile found with this email or dashboard ID.' };
    }
    if (record.status === 'PENDING') {
      return { success: false, error: `Pending verification for ${record.departmentName}.` };
    }
    if (record.status === 'REJECTED') {
      return { success: false, error: record.reviewNotes || 'Application rejected.' };
    }
    if (password !== (record.password || 'alumni123')) {
      return { success: false, error: 'Invalid password.' };
    }

    writeSessionItem(PORTAL_STORAGE_KEYS.CURRENT_STUDENT, null);
    if (studentSupabase) void studentSupabase.auth.signOut();
    setCurrentAlumni(record);
    return { success: true };
  };

  const logout = async () => {
    if (currentAlumni) {
      await logActivity(
        'LOGOUT',
        'AUTH',
        currentAlumni.id,
        `${currentAlumni.fullName} logged out of Alumni Dashboard`
      );
    }
    if (alumniSupabase && isSupabaseConfigured) {
      await alumniSupabase.auth.signOut();
    }
    setCurrentAlumni(null);
  };

  const updateProfile = async (updates: Partial<AlumniRecord>) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    if (alumniSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await alumniSupabase
        .from('alumni')
        .update({
          full_name: updates.fullName ?? currentAlumni.fullName,
          phone: updates.phone ?? currentAlumni.phone,
          current_designation: updates.currentDesignation ?? currentAlumni.currentDesignation,
          current_organization: updates.currentOrganization ?? currentAlumni.currentOrganization,
          city: updates.city ?? currentAlumni.city,
          country: updates.country ?? currentAlumni.country,
          linkedin_url: updates.linkedIn ?? currentAlumni.linkedIn ?? null,
          github_url: updates.github ?? currentAlumni.github ?? null,
          portfolio_url: updates.portfolio ?? currentAlumni.portfolio ?? null,
          bio: updates.bio ?? currentAlumni.bio ?? null,
          skills: updates.skills ?? currentAlumni.skills ?? [],
        })
        .eq('id', currentAlumni.id)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to update alumni profile.' };
      }

      const mapped = mapAlumniRow(savedRow);
      setCurrentAlumni(mapped);
      const nextList = alumniList.map((a) => (a.id === currentAlumni.id ? mapped : a));
      setAlumniList(nextList);
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextList);
      await logActivity(
        'UPDATE_PROFILE',
        'ALUMNI',
        currentAlumni.id,
        `${mapped.fullName} updated profile and career information`,
        mapped
      );
      return { success: true };
    }

    const updated: AlumniRecord = { ...currentAlumni, ...updates };
    const nextList = alumniList.map((a) => (a.id === currentAlumni.id ? updated : a));
    setCurrentAlumni(updated);
    setAlumniList(nextList);
    writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextList);
    return { success: true };
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    if (!newPassword || newPassword.trim().length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }

    if (alumniSupabase && isSupabaseConfigured) {
      const verify = await alumniSupabase.auth.signInWithPassword({
        email: currentAlumni.email,
        password: oldPassword,
      });
      if (verify.error) {
        return { success: false, error: 'Current password does not match records.' };
      }

      const { error } = await alumniSupabase.auth.updateUser({
        password: newPassword.trim(),
      });
      if (error) {
        return { success: false, error: error.message };
      }

      await logActivity(
        'CHANGE_PASSWORD',
        'AUTH',
        currentAlumni.id,
        `${currentAlumni.fullName} updated their dashboard password`
      );
      return { success: true };
    }

    if (oldPassword !== (currentAlumni.password || 'alumni123')) {
      return { success: false, error: 'Current password does not match records.' };
    }

    const updated: AlumniRecord = { ...currentAlumni, password: newPassword };
    const nextList = alumniList.map((a) => (a.id === currentAlumni.id ? updated : a));
    setCurrentAlumni(updated);
    setAlumniList(nextList);
    writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextList);
    return { success: true };
  };

  const shareStory = async (input: {
    title: string;
    category: string;
    quote: string;
    fullStory: string;
    advice?: string;
  }) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    const storyId = `story-alum-${Date.now()}`;
    const combinedFullStory = input.advice
      ? `${input.fullStory.trim()}\n\nAdvice for Students: ${input.advice.trim()}`
      : input.fullStory.trim();

    if (alumniSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await alumniSupabase
        .from('stories')
        .insert({
          id: storyId,
          department_id: currentAlumni.departmentId,
          department_name: currentAlumni.departmentName,
          author_alumni_id: currentAlumni.id,
          title: input.title.trim(),
          category: input.category.trim(),
          author_name: currentAlumni.fullName,
          batch: `${currentAlumni.programme} (${currentAlumni.batch})`,
          designation: `${currentAlumni.currentDesignation} at ${currentAlumni.currentOrganization}`,
          quote: input.quote.trim(),
          full_story: combinedFullStory || null,
          created_by: currentAlumni.fullName,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish alumni story.' };
      }

      const mapped = mapStoryRow(inserted);
      const nextStories = [mapped, ...stories];
      setStories(nextStories);
      writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
      await logActivity('CREATE_STORY', 'STORY', mapped.id, `Published alumni spotlight "${mapped.title}"`);
      return { success: true };
    }

    const newStory: DepartmentStory = {
      id: storyId,
      departmentId: currentAlumni.departmentId,
      departmentName: currentAlumni.departmentName,
      title: input.title.trim(),
      category: input.category.trim(),
      authorName: currentAlumni.fullName,
      batch: `${currentAlumni.programme} (${currentAlumni.batch})`,
      designation: `${currentAlumni.currentDesignation} at ${currentAlumni.currentOrganization}`,
      quote: input.quote.trim(),
      fullStory: combinedFullStory,
      authorAlumniId: currentAlumni.id,
      createdAt: new Date().toISOString(),
      createdBy: currentAlumni.fullName,
    };

    const nextStories = [newStory, ...stories];
    setStories(nextStories);
    writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
    return { success: true };
  };

  const deleteStory = async (storyId: string) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };
    const target = stories.find((s) => s.id === storyId);
    if (!target) return { success: false, error: 'Story not found' };
    if (target.authorAlumniId !== currentAlumni.id) {
      return { success: false, error: 'You can only delete stories you authored.' };
    }

    if (alumniSupabase && isSupabaseConfigured) {
      const { error } = await alumniSupabase.from('stories').delete().eq('id', storyId);
      if (error) {
        return { success: false, error: error.message };
      }
      await logActivity('DELETE_STORY', 'STORY', storyId, `Removed alumni story "${target.title}"`);
    }

    const nextStories = stories.filter((s) => s.id !== storyId);
    setStories(nextStories);
    writeCollection(PORTAL_STORAGE_KEYS.STORIES, nextStories);
    return { success: true };
  };

  const proposeEvent = async (input: {
    title: string;
    category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
    dateBadge: string;
    time: string;
    location: string;
    description: string;
    buttonLabel?: string;
    targetDepartmentIds?: string[];
  }) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    if (input.targetDepartmentIds && input.targetDepartmentIds.length === 0) {
      return { success: false, error: 'Please select at least one target department.' };
    }

    const resolvedTargets = resolveDepartmentTargets(
      input.targetDepartmentIds ?? [currentAlumni.departmentId],
      currentAlumni.departmentId
    );

    const categoryLabels: Record<'reunion' | 'webinar' | 'mentoring' | 'meetup', string> = {
      reunion: 'Campus Reunion',
      webinar: 'Webinars & Talks',
      mentoring: 'Student Mentoring',
      meetup: 'Regional Meetup',
    };

    const eventId = `evt-alum-${Date.now()}`;
    const catLabel = categoryLabels[input.category] || input.category.toUpperCase();
    const btnLabel = input.buttonLabel?.trim() || 'Register Now';

    if (alumniSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await alumniSupabase
        .from('events')
        .insert({
          id: eventId,
          department_id: resolvedTargets.departmentId === 'ALL' ? null : resolvedTargets.departmentId,
          department_name: resolvedTargets.departmentName,
          target_department_ids: resolvedTargets.targetDepartmentIds,
          author_alumni_id: currentAlumni.id,
          title: input.title.trim(),
          category: input.category,
          category_label: catLabel,
          date_badge: input.dateBadge.trim(),
          event_time: input.time.trim(),
          location: input.location.trim(),
          description: input.description.trim(),
          button_label: btnLabel,
          created_by: currentAlumni.fullName,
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
      await logActivity(
        'CREATE_EVENT',
        'EVENT',
        mapped.id,
        `Proposed event "${mapped.title}" for ${mapped.departmentName}`
      );
      return { success: true };
    }

    const newEvent: DepartmentEvent = {
      id: eventId,
      departmentId: resolvedTargets.departmentId,
      departmentName: resolvedTargets.departmentName,
      targetDepartmentIds: resolvedTargets.targetDepartmentIds,
      title: input.title.trim(),
      category: input.category,
      categoryLabel: catLabel,
      dateBadge: input.dateBadge.trim(),
      time: input.time.trim(),
      location: input.location.trim(),
      description: input.description.trim(),
      buttonLabel: btnLabel,
      authorAlumniId: currentAlumni.id,
      createdAt: new Date().toISOString(),
      createdBy: currentAlumni.fullName,
      rsvpCount: 0,
    };

    const nextEvents = [newEvent, ...events];
    setEvents(nextEvents);
    writeCollection(PORTAL_STORAGE_KEYS.EVENTS, nextEvents);
    return { success: true };
  };

  const deleteEvent = async (eventId: string) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };
    const target = events.find((e) => e.id === eventId);
    if (!target) return { success: false, error: 'Event not found' };
    if (target.authorAlumniId !== currentAlumni.id) {
      return { success: false, error: 'You can only delete events you proposed.' };
    }

    if (alumniSupabase && isSupabaseConfigured) {
      const { error } = await alumniSupabase.from('events').delete().eq('id', eventId);
      if (error) {
        return { success: false, error: error.message };
      }
      await logActivity('DELETE_EVENT', 'EVENT', eventId, `Removed proposed event "${target.title}"`);
    }

    const nextEvents = events.filter((e) => e.id !== eventId);
    setEvents(nextEvents);
    writeCollection(PORTAL_STORAGE_KEYS.EVENTS, nextEvents);
    return { success: true };
  };

  const postJob = async (input: {
    title: string;
    company: string;
    location: string;
    jobType: 'Full-time' | 'Internship' | 'Contract' | 'Remote';
    experienceLevel: string;
    description: string;
    requirements: string;
    applyUrlOrEmail: string;
    departmentId?: string;
    targetDepartmentIds?: string[];
  }) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    if (input.targetDepartmentIds && input.targetDepartmentIds.length === 0) {
      return { success: false, error: 'Please select at least one target department.' };
    }

    const requestedIds =
      input.targetDepartmentIds ?? [input.departmentId || currentAlumni.departmentId];
    const resolvedTargets = resolveDepartmentTargets(requestedIds, currentAlumni.departmentId);
    const jobId = `job-${Date.now()}`;

    if (alumniSupabase && isSupabaseConfigured) {
      const { data: inserted, error } = await alumniSupabase
        .from('jobs')
        .insert({
          id: jobId,
          author_alumni_id: currentAlumni.id,
          poster_name: currentAlumni.fullName,
          poster_email: currentAlumni.email,
          department_id:
            resolvedTargets.departmentId === 'ALL' ? null : resolvedTargets.departmentId,
          department_name: resolvedTargets.departmentName,
          target_department_ids: resolvedTargets.targetDepartmentIds,
          batch: currentAlumni.batch,
          title: input.title.trim(),
          company: input.company.trim(),
          location: input.location.trim(),
          job_type: input.jobType,
          experience_level: input.experienceLevel.trim(),
          description: input.description.trim(),
          requirements: input.requirements.trim(),
          apply_url_or_email: input.applyUrlOrEmail.trim(),
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { success: false, error: error?.message || 'Failed to publish job opportunity.' };
      }

      const mapped = mapJobRow(inserted);
      const nextJobs = [mapped, ...jobs];
      setJobs(nextJobs);
      writeCollection(PORTAL_STORAGE_KEYS.JOBS, nextJobs);
      await logActivity(
        'CREATE_JOB',
        'JOB',
        mapped.id,
        `Posted job opening "${mapped.title}" at ${mapped.company}`
      );
      return { success: true };
    }

    const newJob: AlumniJob = {
      id: jobId,
      alumniId: currentAlumni.id,
      alumniName: currentAlumni.fullName,
      alumniEmail: currentAlumni.email,
      departmentId:
        resolvedTargets.departmentId === 'ALL' ? undefined : resolvedTargets.departmentId,
      departmentName: resolvedTargets.departmentName,
      targetDepartmentIds: resolvedTargets.targetDepartmentIds,
      batch: currentAlumni.batch,
      title: input.title.trim(),
      company: input.company.trim(),
      location: input.location.trim(),
      jobType: input.jobType,
      experienceLevel: input.experienceLevel.trim(),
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

  const deleteJob = async (jobId: string) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return { success: false, error: 'Job not found' };
    if (target.alumniId !== currentAlumni.id) {
      return { success: false, error: 'You can only remove job postings you created.' };
    }

    if (alumniSupabase && isSupabaseConfigured) {
      const { error } = await alumniSupabase.from('jobs').delete().eq('id', jobId);
      if (error) {
        return { success: false, error: error.message };
      }
      await logActivity('DELETE_JOB', 'JOB', jobId, `Removed job opening "${target.title}"`);
    }

    const nextJobs = jobs.filter((j) => j.id !== jobId);
    setJobs(nextJobs);
    writeCollection(PORTAL_STORAGE_KEYS.JOBS, nextJobs);
    return { success: true };
  };

  const updateMentorshipOffer = async (input: {
    mentoringAvailable: boolean;
    mentoringTopics: string[];
    mentoringNote: string;
  }) => {
    if (!currentAlumni) return { success: false, error: 'Authentication required' };

    if (alumniSupabase && isSupabaseConfigured) {
      const { data: savedRow, error } = await alumniSupabase
        .from('alumni')
        .update({
          mentoring_available: input.mentoringAvailable,
          mentoring_topics: input.mentoringTopics,
          mentoring_note: input.mentoringNote,
        })
        .eq('id', currentAlumni.id)
        .select('*')
        .single();

      if (error || !savedRow) {
        return { success: false, error: error?.message || 'Failed to update mentorship offer.' };
      }

      const mapped = mapAlumniRow(savedRow);
      setCurrentAlumni(mapped);
      const nextList = alumniList.map((a) => (a.id === currentAlumni.id ? mapped : a));
      setAlumniList(nextList);
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextList);
      await logActivity(
        'UPDATE_MENTORSHIP',
        'MENTORSHIP',
        currentAlumni.id,
        `Updated student mentorship preferences (Available: ${input.mentoringAvailable ? 'Yes' : 'No'})`
      );
      return { success: true };
    }

    const updated: AlumniRecord = {
      ...currentAlumni,
      mentoringAvailable: input.mentoringAvailable,
      mentoringTopics: input.mentoringTopics,
      mentoringNote: input.mentoringNote,
    };
    const nextList = alumniList.map((a) => (a.id === currentAlumni.id ? updated : a));
    setCurrentAlumni(updated);
    setAlumniList(nextList);
    writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, nextList);
    return { success: true };
  };

  const respondToBooking = async (bookingId: string, status: 'ACCEPTED' | 'COMPLETED') => {
    const target = mentorshipBookings.find((b) => b.id === bookingId);

    if (alumniSupabase && isSupabaseConfigured) {
      const { error } = await alumniSupabase
        .from('mentorship_bookings')
        .update({ status })
        .eq('id', bookingId);
      if (error) return;
    }

    const nextBookings = mentorshipBookings.map((b) =>
      b.id === bookingId ? { ...b, status } : b
    );
    setMentorshipBookings(nextBookings);
    writeCollection(PORTAL_STORAGE_KEYS.MENTORSHIP_BOOKINGS, nextBookings);

    if (target) {
      await logActivity(
        'RESPOND_MENTORSHIP',
        'MENTORSHIP',
        bookingId,
        `Marked mentorship request from ${target.studentName} as ${status}`
      );
    }
  };

  const respondToJobApplication = async (
    applicationId: string,
    status: 'REFERRED' | 'REVIEWED'
  ) => {
    const target = jobApplications.find((a) => a.id === applicationId);

    if (alumniSupabase && isSupabaseConfigured) {
      const { error } = await alumniSupabase
        .from('job_applications')
        .update({ status })
        .eq('id', applicationId);
      if (error) return;
    }

    const nextApps = jobApplications.map((a) =>
      a.id === applicationId ? { ...a, status } : a
    );
    setJobApplications(nextApps);
    writeCollection(PORTAL_STORAGE_KEYS.JOB_APPLICATIONS, nextApps);

    if (target) {
      await logActivity(
        'UPDATE_REFERRAL',
        'REFERRAL',
        applicationId,
        `Marked referral request from ${target.studentName} for "${target.jobTitle}" as ${status}`
      );
    }
  };

  return (
    <AlumniStoreContext.Provider
      value={{
        currentAlumni,
        alumniList,
        events,
        stories,
        notices,
        jobs,
        mentorshipBookings,
        eventRsvps,
        jobApplications,
        login,
        logout,
        updateProfile,
        changePassword,
        shareStory,
        deleteStory,
        proposeEvent,
        deleteEvent,
        postJob,
        deleteJob,
        updateMentorshipOffer,
        respondToBooking,
        respondToJobApplication,
      }}
    >
      {children}
    </AlumniStoreContext.Provider>
  );
};

export const useAlumniStore = () => {
  const context = useContext(AlumniStoreContext);
  if (!context) {
    throw new Error('useAlumniStore must be used within an AlumniStoreProvider');
  }
  return context;
};

export default useAlumniStore;
