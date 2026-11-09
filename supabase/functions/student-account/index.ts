import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "https://i400vibefa26.github.io",
  "https://pages.github.iu.edu",
  "https://github.iu.edu",
]);

function isAllowedOrigin(origin: string): boolean {
  if (allowedOrigins.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(".pages.github.iu.edu");
  } catch {
    return false;
  }
}

function corsHeaders(origin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && isAllowedOrigin(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function jsonResponse(
  data: Record<string, string>,
  status: number,
  origin: string | null,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

function defaultKeyFromMap(environmentName: string): string | null {
  const raw = Deno.env.get(environmentName);
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw) as Record<string, unknown>;
    return typeof keys.default === "string" ? keys.default : null;
  } catch {
    return null;
  }
}

function getPublishableKey(): string | null {
  return Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
    Deno.env.get("SUPABASE_ANON_KEY") ??
    defaultKeyFromMap("SUPABASE_PUBLISHABLE_KEYS");
}

function getServerSecretKey(): string | null {
  return Deno.env.get("SUPABASE_SECRET_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    defaultKeyFromMap("SUPABASE_SECRET_KEYS");
}

function isUsernameConflict(error: { code?: string; message?: string } | null): boolean {
  return error?.code === "23505" && error.message?.includes("students_username_ci_unique") === true;
}

Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  if (origin && !isAllowedOrigin(origin)) {
    return jsonResponse({ error: "This website origin is not allowed." }, 403, null);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Use POST to create a student login." }, 405, origin);
  }
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send the student login details as JSON." }, 415, origin);
  }

  const authorization = req.headers.get("authorization") ?? "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse({ error: "Sign in as a teacher before creating a student login." }, 401, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const serverSecretKey = getServerSecretKey();
  if (!supabaseUrl || !publishableKey || !serverSecretKey) {
    return jsonResponse({ error: "The student account service is not configured." }, 503, origin);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "The request body must be valid JSON." }, 400, origin);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Provide a student, username, and PIN." }, 400, origin);
  }
  const input = body as Record<string, unknown>;
  if ("role" in input) {
    return jsonResponse({ error: "Student roles are assigned by the account service." }, 400, origin);
  }

  const studentId = typeof input.studentId === "string" ? input.studentId : "";
  const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
  const pin = typeof input.pin === "string" ? input.pin : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(studentId)) {
    return jsonResponse({ error: "Choose a valid student record." }, 400, origin);
  }
  if (!/^[a-z0-9][a-z0-9_-]{2,19}$/.test(username)) {
    return jsonResponse({ error: "Username must be 3–20 characters using letters, numbers, underscores, or hyphens." }, 400, origin);
  }
  if (!/^\d{6,12}$/.test(pin)) {
    return jsonResponse({ error: "PIN must contain 6–12 digits." }, 400, origin);
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${tokenMatch[1]}` } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(tokenMatch[1]);
  if (authError || !authData.user) {
    return jsonResponse({ error: "Your sign-in is invalid or has expired. Please sign in again." }, 401, origin);
  }

  const { data: teacherProfile, error: teacherProfileError } = await userClient
    .from("profiles")
    .select("id, school_id, role")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (teacherProfileError || !teacherProfile || teacherProfile.role !== "teacher") {
    return jsonResponse({ error: "Only the teacher who owns a class can create its student logins." }, 403, origin);
  }

  const { data: student, error: studentError } = await userClient
    .from("students")
    .select("id, school_id, class_id, display_name, auth_user_id, username")
    .eq("id", studentId)
    .maybeSingle();
  if (studentError || !student || student.school_id !== teacherProfile.school_id) {
    return jsonResponse({ error: "That student is not available in one of your classes." }, 404, origin);
  }

  const { data: ownedClass, error: classError } = await userClient
    .from("classes")
    .select("id")
    .eq("id", student.class_id)
    .eq("school_id", student.school_id)
    .eq("teacher_id", authData.user.id)
    .maybeSingle();
  if (classError || !ownedClass) {
    return jsonResponse({ error: "That student is not available in one of your classes." }, 404, origin);
  }
  if (student.auth_user_id) {
    return jsonResponse({ error: "This student already has a login." }, 409, origin);
  }

  const adminClient = createClient(supabaseUrl, serverSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  const { data: usernameMatch, error: usernameLookupError } = await adminClient
    .from("students")
    .select("id")
    .eq("username", username)
    .neq("id", student.id)
    .limit(1)
    .maybeSingle();
  if (usernameLookupError) {
    return jsonResponse({ error: "We could not check that username. Please try again." }, 503, origin);
  }
  if (usernameMatch) {
    return jsonResponse({ error: "That username is already in use. Choose another one." }, 409, origin);
  }

  // The synthetic address is stable per student and is never shown to the child.
  // The PIN is sent only to Supabase Auth and is never stored in app tables/logs.
  const syntheticEmail = `student-${student.id}@students.invalid`;
  let createdAuthUserId: string | null = null;

  async function removeCreatedAuthUser(): Promise<boolean> {
    if (!createdAuthUserId) return true;
    try {
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(createdAuthUserId);
      if (deleteError) return false;
      createdAuthUserId = null;
      return true;
    } catch {
      return false;
    }
  }

  try {
    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email: syntheticEmail,
      password: pin,
      email_confirm: true,
      user_metadata: { display_name: student.display_name },
    });
    if (createError || !created.user) {
      if (createError?.code === "user_already_exists" || createError?.code === "email_exists") {
        return jsonResponse({ error: "An Auth account already exists for this student. Ask an administrator to review the account link." }, 409, origin);
      }
      return jsonResponse({ error: "We could not create the student Auth account. Check the Auth password settings and try again." }, 400, origin);
    }
    createdAuthUserId = created.user.id;

    // The existing auth.users trigger first creates a teacher profile. This
    // trusted server update changes it to student before returning to the caller.
    const { data: updatedProfile, error: profileUpdateError } = await adminClient
      .from("profiles")
      .update({
        school_id: student.school_id,
        display_name: student.display_name,
        role: "student",
      })
      .eq("id", createdAuthUserId)
      .select("id")
      .maybeSingle();
    if (profileUpdateError || !updatedProfile) {
      const removed = await removeCreatedAuthUser();
      if (!removed) {
        return jsonResponse({ error: "Account setup failed and cleanup could not be confirmed. Contact an administrator before retrying." }, 500, origin);
      }
      return jsonResponse({ error: "The student account was created but could not be assigned its student profile. Please try again." }, 500, origin);
    }

    const { data: linkedStudent, error: linkError } = await adminClient
      .from("students")
      .update({ auth_user_id: createdAuthUserId, username })
      .eq("id", student.id)
      .is("auth_user_id", null)
      .select("id")
      .maybeSingle();
    if (linkError || !linkedStudent) {
      const removed = await removeCreatedAuthUser();
      if (!removed) {
        return jsonResponse({ error: "Account setup failed and cleanup could not be confirmed. Contact an administrator before retrying." }, 500, origin);
      }
      if (isUsernameConflict(linkError)) {
        return jsonResponse({ error: "That username is already in use. Choose another one." }, 409, origin);
      }
      return jsonResponse({ error: "We could not link the account to this student. Please refresh and try again." }, 409, origin);
    }

    createdAuthUserId = null;
    return jsonResponse({ success: "Student login created.", username }, 200, origin);
  } catch {
    const removed = await removeCreatedAuthUser();
    return jsonResponse({
      error: removed
        ? "We could not create the student login. Please try again."
        : "Account setup failed and cleanup could not be confirmed. Contact an administrator before retrying.",
    }, 500, origin);
  }
});
