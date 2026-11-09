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

const genericLoginError = "Username or PIN is incorrect. Please try again.";
const failedLoginLimit = 5;
const failureWindowMs = 10 * 60 * 1000;
const lockoutMs = 10 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; startedAt: number; blockedUntil: number }>();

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
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
): Response {
  return new Response(JSON.stringify(body), {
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

function clientAddress(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return req.headers.get("cf-connecting-ip") ?? forwarded ?? req.headers.get("x-real-ip") ?? "unknown";
}

function rateLimitKey(address: string, username: string): string {
  return `${address}:${username}`;
}

function isRateLimited(key: string, now: number): boolean {
  const bucket = failedAttempts.get(key);
  if (!bucket) return false;
  if (bucket.blockedUntil > now) return true;
  if (now - bucket.startedAt >= failureWindowMs) failedAttempts.delete(key);
  return false;
}

function recordFailure(key: string, now: number): void {
  if (failedAttempts.size > 5000) {
    for (const [storedKey, bucket] of failedAttempts) {
      if (now - bucket.startedAt >= failureWindowMs && bucket.blockedUntil <= now) {
        failedAttempts.delete(storedKey);
      }
    }
  }
  const bucket = failedAttempts.get(key);
  if (!bucket || now - bucket.startedAt >= failureWindowMs) {
    failedAttempts.set(key, { count: 1, startedAt: now, blockedUntil: 0 });
    return;
  }
  bucket.count += 1;
  if (bucket.count >= failedLoginLimit) bucket.blockedUntil = now + lockoutMs;
}

function clearFailures(key: string): void {
  failedAttempts.delete(key);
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
    return jsonResponse({ error: "Use POST to sign in." }, 405, origin);
  }
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const serverSecretKey = getServerSecretKey();
  if (!supabaseUrl || !publishableKey || !serverSecretKey) {
    return jsonResponse({ error: "Student sign-in is temporarily unavailable." }, 503, origin);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }
  const input = body && typeof body === "object" && !Array.isArray(body)
    ? body as Record<string, unknown>
    : {};
  const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
  const pin = typeof input.pin === "string" ? input.pin : "";
  const key = rateLimitKey(clientAddress(req), username || "invalid");
  const now = Date.now();
  if (isRateLimited(key, now)) {
    return jsonResponse({ error: "Too many tries. Please wait a little, then try again." }, 429, origin);
  }
  if (!/^[a-z0-9][a-z0-9_-]{2,19}$/.test(username) || !/^\d{6,12}$/.test(pin)) {
    recordFailure(key, now);
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }

  const normalizedUrl = supabaseUrl.replace(/\/+$/, "");
  const adminClient = createClient(supabaseUrl, serverSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: student, error: lookupError } = await adminClient
    .from("students")
    .select("id, auth_user_id, username, school_id")
    .eq("username", username)
    .maybeSingle();
  if (lookupError) {
    return jsonResponse({ error: "Student sign-in is temporarily unavailable." }, 503, origin);
  }

  const syntheticEmail = student?.id
    ? `student-${student.id}@students.invalid`
    : "student-not-found@students.invalid";
  let authResponse: Response;
  try {
    authResponse = await fetch(`${normalizedUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": publishableKey,
      },
      body: JSON.stringify({ email: syntheticEmail, password: pin }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return jsonResponse({ error: "Student sign-in is temporarily unavailable." }, 503, origin);
  }

  if (authResponse.status === 429) {
    recordFailure(key, now);
    return jsonResponse({ error: "Too many tries. Please wait a little, then try again." }, 429, origin);
  }
  if (!authResponse.ok) {
    recordFailure(key, now);
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }

  let authSession: Record<string, unknown>;
  try {
    authSession = await authResponse.json();
  } catch {
    return jsonResponse({ error: "Student sign-in is temporarily unavailable." }, 503, origin);
  }
  const authUser = authSession.user as { id?: string } | undefined;
  const accessToken = authSession.access_token;
  const refreshToken = authSession.refresh_token;
  if (!student?.id || !student.auth_user_id || student.username?.trim().toLowerCase() !== username ||
    authUser?.id !== student.auth_user_id || typeof accessToken !== "string" || typeof refreshToken !== "string") {
    if (typeof accessToken === "string") {
      try {
        await fetch(`${normalizedUrl}/auth/v1/logout`, {
          method: "POST",
          headers: {
            "apikey": publishableKey,
            "Authorization": `Bearer ${accessToken}`,
          },
          signal: AbortSignal.timeout(10000),
        });
      } catch {
        // Do not expose token details; the invalid session is never returned to the browser.
      }
    }
    recordFailure(key, now);
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("id, role, school_id")
    .eq("id", student.auth_user_id)
    .maybeSingle();
  if (profileError || profile?.id !== student.auth_user_id || profile.role !== "student" ||
    profile.school_id !== student.school_id) {
    try {
      await fetch(`${normalizedUrl}/auth/v1/logout`, {
        method: "POST",
        headers: {
          "apikey": publishableKey,
          "Authorization": `Bearer ${accessToken}`,
        },
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      // The session is withheld even if revocation is temporarily unavailable.
    }
    return jsonResponse({ error: genericLoginError }, 401, origin);
  }

  clearFailures(key);
  return jsonResponse({
    session: {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: authSession.expires_in,
      expires_at: authSession.expires_at,
      token_type: authSession.token_type,
    },
  }, 200, origin);
});
