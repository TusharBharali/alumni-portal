import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function createClients() {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  const serviceClient = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const anonClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return { serviceClient, anonClient };
}

async function verifySuperAdmin(req: Request, serviceClient: ReturnType<typeof createClient>) {
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { ok: false as const, error: 'Missing Authorization token' };
  }

  const { data: userData, error: userErr } = await serviceClient.auth.getUser(token);
  if (userErr || !userData?.user) {
    return { ok: false as const, error: 'Invalid or expired session token' };
  }

  const { data: adminRow, error: adminErr } = await serviceClient
    .from('admin_users')
    .select('*')
    .eq('auth_uid', userData.user.id)
    .eq('status', 'ACTIVE')
    .maybeSingle();

  if (adminErr || !adminRow || adminRow.role !== 'SUPER_ADMIN') {
    return { ok: false as const, error: 'Super Admin privileges required.' };
  }

  return { ok: true as const, admin: adminRow };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const action = typeof body?.action === 'string' ? body.action : '';
    const { serviceClient, anonClient } = createClients();

    // ------------------------------------------------------------------
    // 1. PORTAL LOGIN (admin | alumni | student)
    // ------------------------------------------------------------------
    if (action === 'login') {
      const portal = String(body.portal || '').toLowerCase();
      const rawIdentifier = String(body.identifier || '').trim();
      const password = String(body.password || '');

      if (!rawIdentifier || !password) {
        return jsonResponse({ success: false, error: 'Please provide both identifier and password.' });
      }

      const lowerId = rawIdentifier.toLowerCase();
      const upperId = rawIdentifier.toUpperCase();

      if (portal === 'admin') {
        const { data: adminRow } = await serviceClient
          .from('admin_users')
          .select('*')
          .ilike('email', lowerId)
          .maybeSingle();

        if (!adminRow) {
          return jsonResponse({ success: false, error: 'Invalid email or password.' });
        }

        const { data: authData, error: authErr } = await anonClient.auth.signInWithPassword({
          email: adminRow.email,
          password,
        });

        if (authErr || !authData?.session) {
          return jsonResponse({ success: false, error: 'Invalid email or password.' });
        }

        if (adminRow.status !== 'ACTIVE') {
          return jsonResponse({
            success: false,
            error: 'This department admin account has been deactivated by the Super Admin.',
          });
        }

        const nowIso = new Date().toISOString();
        await serviceClient
          .from('admin_users')
          .update({ last_login: nowIso, auth_uid: authData.user.id })
          .eq('id', adminRow.id);

        await serviceClient.from('activity_logs').insert({
          id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
          actor_id: adminRow.id,
          actor_name: adminRow.name,
          actor_role: adminRow.role,
          action: 'LOGIN',
          target_type: 'AUTH',
          target_id: adminRow.id,
          details: `Signed in successfully (${adminRow.email})`,
        });

        return jsonResponse({
          success: true,
          session: authData.session,
          record: { ...adminRow, last_login: nowIso },
        });
      }

      if (portal === 'alumni') {
        const { data: alumByEmail } = await serviceClient
          .from('alumni')
          .select('*')
          .ilike('email', lowerId)
          .maybeSingle();

        const { data: alumByDash } = alumByEmail
          ? { data: alumByEmail }
          : await serviceClient
              .from('alumni')
              .select('*')
              .ilike('dashboard_id', upperId)
              .maybeSingle();

        const alum = alumByDash;
        if (!alum) {
          return jsonResponse({
            success: false,
            error: 'Account not found. Check your email or Alumni Dashboard ID.',
          });
        }

        const { data: authData, error: authErr } = await anonClient.auth.signInWithPassword({
          email: alum.email,
          password,
        });

        if (authErr || !authData?.session) {
          return jsonResponse({ success: false, error: 'Incorrect password.' });
        }

        if (alum.status === 'PENDING') {
          return jsonResponse({
            success: false,
            error: `Your alumni registration for ${alum.department_name} is pending administrator verification.`,
          });
        }

        if (alum.status === 'REJECTED') {
          return jsonResponse({
            success: false,
            error: `Your application was not approved. Reason: ${alum.review_notes || 'Unverifiable records'}`,
          });
        }

        await serviceClient.from('activity_logs').insert({
          id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
          actor_id: alum.id,
          actor_name: alum.full_name,
          actor_role: 'ALUMNI',
          action: 'LOGIN',
          target_type: 'AUTH',
          target_id: alum.id,
          details: `Alumni ${alum.full_name} logged into Alumni Dashboard`,
        });

        return jsonResponse({
          success: true,
          session: authData.session,
          record: alum,
        });
      }

      if (portal === 'student') {
        const { data: studentByEmail } = await serviceClient
          .from('students')
          .select('*')
          .ilike('email', lowerId)
          .maybeSingle();

        const { data: studentByRoll } = studentByEmail
          ? { data: studentByEmail }
          : await serviceClient
              .from('students')
              .select('*')
              .ilike('roll_number', upperId)
              .maybeSingle();

        const student = studentByRoll;
        if (!student) {
          return jsonResponse({
            success: false,
            error: 'No student account found with that Roll Number or Email.',
          });
        }

        const { data: authData, error: authErr } = await anonClient.auth.signInWithPassword({
          email: student.email,
          password,
        });

        if (authErr || !authData?.session) {
          return jsonResponse({ success: false, error: 'Incorrect password. Please try again.' });
        }

        if (student.status === 'PENDING') {
          return jsonResponse({
            success: false,
            error: `Your registration for ${student.department_name} is currently pending approval by the Department Administrator.`,
          });
        }

        if (student.status === 'REJECTED') {
          return jsonResponse({
            success: false,
            error: `Registration rejected: ${student.review_notes || 'Please contact your department office.'}`,
          });
        }

        await serviceClient.from('activity_logs').insert({
          id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
          actor_id: student.id,
          actor_name: student.full_name,
          actor_role: 'STUDENT',
          action: 'LOGIN',
          target_type: 'AUTH',
          target_id: student.id,
          details: `Student ${student.full_name} (${student.roll_number}) signed into Student Gateway`,
        });

        return jsonResponse({
          success: true,
          session: authData.session,
          record: student,
        });
      }

      return jsonResponse({ success: false, error: 'Unsupported portal type.' }, 400);
    }

    // ------------------------------------------------------------------
    // 2. PUBLIC REGISTRATION: ALUMNI
    // ------------------------------------------------------------------
    if (action === 'register-alumni') {
      const input = body.input || {};
      const email = String(input.email || '').trim().toLowerCase();
      const fullName = String(input.fullName || '').trim();
      const departmentId = String(input.departmentId || '').trim();
      const password = String(input.password || '').trim() || 'alumni123';

      if (!email || !fullName || !departmentId) {
        return jsonResponse({ success: false, error: 'Missing required alumni registration fields.' });
      }

      const { data: existing } = await serviceClient
        .from('alumni')
        .select('id, status')
        .ilike('email', email)
        .maybeSingle();

      if (existing) {
        return jsonResponse({
          success: false,
          error: `An application or account with email ${email} already exists (Status: ${existing.status}).`,
        });
      }

      const { data: dept } = await serviceClient
        .from('departments')
        .select('*')
        .eq('id', departmentId)
        .maybeSingle();

      if (!dept) {
        return jsonResponse({ success: false, error: 'Invalid academic department selected.' });
      }

      const { data: createdAuth, error: authErr } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { portal_role: 'ALUMNI', department_id: dept.id },
      });

      if (authErr || !createdAuth?.user) {
        return jsonResponse({
          success: false,
          error: authErr?.message || 'Could not create alumni auth credentials.',
        });
      }

      const recordId = `alum-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const { data: inserted, error: insertErr } = await serviceClient
        .from('alumni')
        .insert({
          id: recordId,
          auth_uid: createdAuth.user.id,
          full_name: fullName,
          email,
          phone: String(input.phone || '').trim() || null,
          department_id: dept.id,
          department_name: dept.name,
          school_name: dept.school_name,
          programme: String(input.programme || '').trim(),
          batch: String(input.batch || '').trim(),
          graduation_year: Number(input.graduationYear) || 2022,
          current_designation: String(input.currentDesignation || '').trim(),
          current_organization: String(input.currentOrganization || '').trim(),
          city: String(input.city || '').trim(),
          country: 'India',
          linkedin_url: String(input.linkedIn || '').trim() || null,
          mentoring_available: Boolean(input.mentoringAvailable),
          mentoring_topics: input.mentoringAvailable ? ['Career Guidance'] : [],
          pass_certificate_name: input.passCertificateName || null,
          pass_certificate_type: input.passCertificateType || null,
          pass_certificate_path: input.passCertificatePath || null,
          status: 'PENDING',
        })
        .select('*')
        .single();

      if (insertErr || !inserted) {
        await serviceClient.auth.admin.deleteUser(createdAuth.user.id);
        return jsonResponse({
          success: false,
          error: insertErr?.message || 'Could not save alumni registration.',
        });
      }

      await serviceClient.from('activity_logs').insert({
        id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        actor_id: inserted.id,
        actor_name: inserted.full_name,
        actor_role: 'PUBLIC',
        action: 'REGISTER_ALUMNI',
        target_type: 'ALUMNI',
        target_id: inserted.id,
        details: `Submitted alumni registration for ${inserted.department_name} (${inserted.programme}, ${inserted.batch})`,
      });

      return jsonResponse({ success: true, record: inserted });
    }

    // ------------------------------------------------------------------
    // 3. PUBLIC REGISTRATION: STUDENT
    // ------------------------------------------------------------------
    if (action === 'register-student') {
      const input = body.input || {};
      const email = String(input.email || '').trim().toLowerCase();
      const rollNumber = String(input.rollNumber || '').trim().toUpperCase();
      const fullName = String(input.fullName || '').trim();
      const departmentId = String(input.departmentId || '').trim();
      const password = String(input.password || '').trim() || 'student123';

      if (!email || !rollNumber || !fullName || !departmentId) {
        return jsonResponse({ success: false, error: 'Missing required student registration fields.' });
      }

      const { data: existingByRoll } = await serviceClient
        .from('students')
        .select('id, status')
        .ilike('roll_number', rollNumber)
        .maybeSingle();

      const { data: existingByEmail } = existingByRoll
        ? { data: existingByRoll }
        : await serviceClient
            .from('students')
            .select('id, status')
            .ilike('email', email)
            .maybeSingle();

      if (existingByEmail) {
        return jsonResponse({
          success: false,
          error: `Student with Roll Number ${rollNumber} or Email ${email} is already registered (Status: ${existingByEmail.status}).`,
        });
      }

      const { data: dept } = await serviceClient
        .from('departments')
        .select('*')
        .eq('id', departmentId)
        .maybeSingle();

      if (!dept) {
        return jsonResponse({ success: false, error: 'Invalid department selected.' });
      }

      const { data: createdAuth, error: authErr } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { portal_role: 'STUDENT', department_id: dept.id },
      });

      if (authErr || !createdAuth?.user) {
        return jsonResponse({
          success: false,
          error: authErr?.message || 'Could not create student auth account.',
        });
      }

      const studentId = `student-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const { data: inserted, error: insertErr } = await serviceClient
        .from('students')
        .insert({
          id: studentId,
          auth_uid: createdAuth.user.id,
          full_name: fullName,
          roll_number: rollNumber,
          email,
          department_id: dept.id,
          department_name: dept.name,
          school_name: dept.school_name,
          programme: String(input.programme || '').trim(),
          current_semester: String(input.currentSemester || '').trim(),
          batch: String(input.batch || '').trim(),
          status: 'PENDING',
        })
        .select('*')
        .single();

      if (insertErr || !inserted) {
        await serviceClient.auth.admin.deleteUser(createdAuth.user.id);
        return jsonResponse({
          success: false,
          error: insertErr?.message || 'Could not save student registration.',
        });
      }

      await serviceClient.from('activity_logs').insert({
        id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        actor_id: inserted.id,
        actor_name: inserted.full_name,
        actor_role: 'STUDENT',
        action: 'REGISTER_STUDENT',
        target_type: 'STUDENT',
        target_id: inserted.id,
        details: `Submitted student registration for ${inserted.roll_number} (${inserted.department_name})`,
      });

      return jsonResponse({ success: true, student: inserted });
    }

    // ------------------------------------------------------------------
    // 4. SUPER ADMIN: CREATE SUB-ADMIN
    // ------------------------------------------------------------------
    if (action === 'admin-create-subadmin') {
      const authCheck = await verifySuperAdmin(req, serviceClient);
      if (!authCheck.ok) {
        return jsonResponse({ success: false, error: authCheck.error }, 403);
      }

      const input = body.input || {};
      const email = String(input.email || '').trim().toLowerCase();
      const name = String(input.name || '').trim();
      const departmentId = String(input.departmentId || '').trim();
      const password = String(input.password || '').trim() || 'dept123';

      if (!email || !name || !departmentId) {
        return jsonResponse({ success: false, error: 'Name, email, and department are required.' });
      }

      const { data: existing } = await serviceClient
        .from('admin_users')
        .select('id')
        .ilike('email', email)
        .maybeSingle();

      if (existing) {
        return jsonResponse({ success: false, error: 'An administrator with this email already exists.' });
      }

      const { data: dept } = await serviceClient
        .from('departments')
        .select('*')
        .eq('id', departmentId)
        .maybeSingle();

      if (!dept) {
        return jsonResponse({ success: false, error: 'Invalid department selected.' });
      }

      const { data: createdAuth, error: authErr } = await serviceClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { portal_role: 'DEPT_ADMIN', department_id: dept.id },
      });

      if (authErr || !createdAuth?.user) {
        return jsonResponse({
          success: false,
          error: authErr?.message || 'Failed to create auth account for sub-admin.',
        });
      }

      const adminId = `user-dept-${dept.code.toLowerCase()}-${Date.now().toString().slice(-4)}`;
      const { data: inserted, error: insertErr } = await serviceClient
        .from('admin_users')
        .insert({
          id: adminId,
          auth_uid: createdAuth.user.id,
          name,
          email,
          role: 'DEPT_ADMIN',
          department_id: dept.id,
          department_name: dept.name,
          school_name: dept.school_name,
          status: 'ACTIVE',
        })
        .select('*')
        .single();

      if (insertErr || !inserted) {
        await serviceClient.auth.admin.deleteUser(createdAuth.user.id);
        return jsonResponse({
          success: false,
          error: insertErr?.message || 'Failed to create department sub-admin.',
        });
      }

      await serviceClient.from('activity_logs').insert({
        id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        actor_id: authCheck.admin.id,
        actor_name: authCheck.admin.name,
        actor_role: authCheck.admin.role,
        action: 'CREATE_SUB_ADMIN',
        target_type: 'SUB_ADMIN',
        target_id: inserted.id,
        details: `Created sub-admin ${inserted.name} (${inserted.email}) for ${dept.name}`,
      });

      return jsonResponse({ success: true, adminUser: inserted });
    }

    // ------------------------------------------------------------------
    // 5. SUPER ADMIN: RESET SUB-ADMIN PASSWORD
    // ------------------------------------------------------------------
    if (action === 'admin-reset-password') {
      const authCheck = await verifySuperAdmin(req, serviceClient);
      if (!authCheck.ok) {
        return jsonResponse({ success: false, error: authCheck.error }, 403);
      }

      const subAdminId = String(body.subAdminId || '');
      const newPassword = String(body.newPassword || '').trim();
      if (!newPassword || newPassword.length < 6) {
        return jsonResponse({ success: false, error: 'Password must be at least 6 characters long.' });
      }

      const { data: target } = await serviceClient
        .from('admin_users')
        .select('*')
        .eq('id', subAdminId)
        .eq('role', 'DEPT_ADMIN')
        .maybeSingle();

      if (!target) {
        return jsonResponse({ success: false, error: 'Department admin account not found.' });
      }

      if (target.auth_uid) {
        const { error: updErr } = await serviceClient.auth.admin.updateUserById(target.auth_uid, {
          password: newPassword,
        });
        if (updErr) {
          return jsonResponse({ success: false, error: updErr.message });
        }
      }

      await serviceClient.from('activity_logs').insert({
        id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        actor_id: authCheck.admin.id,
        actor_name: authCheck.admin.name,
        actor_role: authCheck.admin.role,
        action: 'RESET_SUB_ADMIN_PASSWORD',
        target_type: 'SUB_ADMIN',
        target_id: target.id,
        details: `Super Admin reset password for ${target.name} (${target.department_name})`,
      });

      return jsonResponse({ success: true });
    }

    // ------------------------------------------------------------------
    // 6. SUPER ADMIN: DELETE SUB-ADMIN
    // ------------------------------------------------------------------
    if (action === 'admin-delete-subadmin') {
      const authCheck = await verifySuperAdmin(req, serviceClient);
      if (!authCheck.ok) {
        return jsonResponse({ success: false, error: authCheck.error }, 403);
      }

      const userId = String(body.userId || '');
      const { data: target } = await serviceClient
        .from('admin_users')
        .select('*')
        .eq('id', userId)
        .eq('role', 'DEPT_ADMIN')
        .maybeSingle();

      if (!target) {
        return jsonResponse({ success: false, error: 'Department admin account not found.' });
      }

      await serviceClient.from('admin_users').delete().eq('id', target.id);
      if (target.auth_uid) {
        await serviceClient.auth.admin.deleteUser(target.auth_uid);
      }

      await serviceClient.from('activity_logs').insert({
        id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        actor_id: authCheck.admin.id,
        actor_name: authCheck.admin.name,
        actor_role: authCheck.admin.role,
        action: 'DELETE_SUB_ADMIN',
        target_type: 'SUB_ADMIN',
        target_id: target.id,
        details: `Deleted sub-admin ${target.name} (${target.department_name})`,
      });

      return jsonResponse({ success: true });
    }

    return jsonResponse({ success: false, error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ success: false, error: message }, 500);
  }
});
