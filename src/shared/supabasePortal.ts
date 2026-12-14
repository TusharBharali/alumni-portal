import type { Session, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';
import { adminSupabase, supabase } from '../lib/supabase';
import { AlumniRecord, StudentRecord } from '../admin/types';
import { PORTAL_STORAGE_KEYS, SEED_DEFAULTS, readCollection, writeCollection } from './portalStorage';
import {
  mapAlumniDirectoryRow,
  mapAlumniRow,
  mapEventRow,
  mapJobRow,
  mapNoticeRow,
  mapStoryRow,
  mapStudentRow,
} from './supabaseMappers';

export interface PortalAuthResponse<T = Record<string, unknown>> {
  success: boolean;
  error?: string;
  session?: Session;
  record?: T;
  student?: Record<string, unknown>;
  adminUser?: Record<string, unknown>;
}

/**
 * Invokes the deployed `portal-auth` Supabase Edge Function cleanly.
 */
export async function invokePortalAuth<T = Record<string, unknown>>(
  body: Record<string, unknown>,
  accessToken?: string
): Promise<PortalAuthResponse<T>> {
  if (!supabase) {
    return { success: false, error: 'Supabase client is not configured.' };
  }

  try {
    const { data, error } = await supabase.functions.invoke('portal-auth', {
      body,
      ...(accessToken
        ? {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        : {}),
    });

    if (error) {
      return { success: false, error: error.message || 'Authentication service error.' };
    }

    return (data as PortalAuthResponse<T>) || { success: false, error: 'Empty server response.' };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unable to reach Supabase service.',
    };
  }
}

/**
 * Inserts an audit log row into Supabase when authenticated.
 */
export async function writeSupabaseAuditLog(
  client: SupabaseClient<Database> | null,
  entry: {
    id?: string;
    actorId: string;
    actorName: string;
    actorRole: 'SUPER_ADMIN' | 'DEPT_ADMIN' | 'ALUMNI' | 'STUDENT' | 'PUBLIC';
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
  }
): Promise<void> {
  if (!client) return;
  try {
    await client.from('activity_logs').insert({
      id: entry.id || `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      actor_id: entry.actorId,
      actor_name: entry.actorName,
      actor_role: entry.actorRole,
      action: entry.action,
      target_type: entry.targetType,
      target_id: entry.targetId,
      details: entry.details,
    });
  } catch {
    // Non-blocking audit log fallback
  }
}

/**
 * Hydrates public catalog tables (`events`, `stories`, `notices`, `jobs`, `alumni_directory`)
 * directly from live Supabase PostgreSQL on app startup.
 */
export async function hydratePublicPortalFromSupabase(): Promise<void> {
  if (!supabase || typeof window === 'undefined') return;

  try {
    const [eventsRes, storiesRes, noticesRes, jobsRes, dirRes] = await Promise.all([
      supabase.from('events').select('*').order('created_at', { ascending: false }),
      supabase.from('stories').select('*').order('created_at', { ascending: false }),
      supabase.from('notices').select('*').order('created_at', { ascending: false }),
      supabase.from('jobs').select('*').order('created_at', { ascending: false }),
      supabase.from('alumni_directory').select('*'),
    ]);

    if (eventsRes.data && !eventsRes.error) {
      writeCollection(PORTAL_STORAGE_KEYS.EVENTS, eventsRes.data.map(mapEventRow));
    }

    if (storiesRes.data && !storiesRes.error) {
      writeCollection(PORTAL_STORAGE_KEYS.STORIES, storiesRes.data.map(mapStoryRow));
    }

    if (noticesRes.data && !noticesRes.error) {
      writeCollection(PORTAL_STORAGE_KEYS.NOTICES, noticesRes.data.map(mapNoticeRow));
    }

    if (jobsRes.data && !jobsRes.error) {
      writeCollection(PORTAL_STORAGE_KEYS.JOBS, jobsRes.data.map(mapJobRow));
    }

    if (dirRes.data && !dirRes.error) {
      const existingLocal = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
      const nonApprovedLocal = existingLocal.filter((a) => a.status !== 'APPROVED');
      const liveApproved = dirRes.data.map((row) => {
        const mapped = mapAlumniDirectoryRow(row);
        const existingMatch = existingLocal.find((l) => l.id === mapped.id);
        return existingMatch
          ? {
              ...existingMatch,
              ...mapped,
              email: existingMatch.email || mapped.email,
              phone: existingMatch.phone || mapped.phone,
            }
          : mapped;
      });
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, [...liveApproved, ...nonApprovedLocal]);
    }
  } catch {
    // Keep cached fallback if offline
  }
}

/**
 * Uploads a pass certificate PDF/JPG/PNG to the private `pass-certificates` bucket.
 */
export async function uploadPassCertificateToStorage(
  recordId: string,
  file: File
): Promise<string | null> {
  if (!supabase) return null;
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectPath = `registrations/${recordId}_${safeName}`;
    const res = await supabase.storage
      .from('pass-certificates')
      .upload(objectPath, file, {
        contentType: file.type || undefined,
        upsert: false,
      });
    return res.error ? null : res.data.path;
  } catch {
    return null;
  }
}

/**
 * Generates a short-lived signed URL for inspecting private pass certificates in Admin Portal.
 */
export async function getPassCertificateSignedUrl(path: string): Promise<string | null> {
  const client = adminSupabase || supabase;
  if (!client || !path) return null;
  try {
    const { data, error } = await client.storage
      .from('pass-certificates')
      .createSignedUrl(path, 600);
    return error ? null : data.signedUrl;
  } catch {
    return null;
  }
}

/**
 * Submits alumni registration to live Supabase via `portal-auth` Edge Function + Storage upload.
 */
export async function registerAlumniInSupabase(
  input: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    password?: string;
    departmentId: string;
    programme: string;
    batch: string;
    graduationYear: number;
    currentDesignation: string;
    currentOrganization: string;
    city: string;
    linkedIn?: string;
    mentoringAvailable: boolean;
    passCertificateName?: string;
    passCertificateType?: string;
  },
  certificateFile?: File | null
): Promise<{ success: boolean; error?: string; record?: AlumniRecord }> {
  let passCertificatePath: string | null = null;
  if (certificateFile) {
    passCertificatePath = await uploadPassCertificateToStorage(input.id, certificateFile);
  }

  const res = await invokePortalAuth<Database['public']['Tables']['alumni']['Row']>({
    action: 'register-alumni',
    input: {
      ...input,
      passCertificatePath,
    },
  });

  if (!res.success || !res.record) {
    return { success: false, error: res.error || 'Could not submit alumni registration.' };
  }

  return { success: true, record: mapAlumniRow(res.record) };
}

/**
 * Submits student registration to live Supabase via `portal-auth` Edge Function.
 */
export async function registerStudentInSupabase(input: {
  id: string;
  fullName: string;
  rollNumber: string;
  email: string;
  password?: string;
  departmentId: string;
  programme: string;
  currentSemester: string;
  batch: string;
}): Promise<{ success: boolean; error?: string; student?: StudentRecord }> {
  const res = await invokePortalAuth({
    action: 'register-student',
    input,
  });

  if (!res.success || !res.student) {
    return { success: false, error: res.error || 'Could not submit student registration.' };
  }

  return {
    success: true,
    student: mapStudentRow(res.student as unknown as Database['public']['Tables']['students']['Row']),
  };
}

