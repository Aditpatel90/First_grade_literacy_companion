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

const activityId = "a2073b55-2a0c-4d45-a385-b3af21ca3015";
const answerChoices = [
  ["B", "T", "S"],
  ["Car", "Dog", "Fish"],
  ["Dog", "Sun", "Bed"],
  ["P", "M", "T"],
  ["C", "B", "F"],
];
const correctAnswers = ["B", "Car", "Dog", "P", "C"];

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

function attemptResponse(
  attempt: { id: string; correct_count: number; question_count: number },
): Record<string, unknown> {
  return {
    attempt_id: attempt.id,
    correct_count: attempt.correct_count,
    question_count: attempt.question_count,
    stars_earned: attempt.correct_count,
  };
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
    return jsonResponse({ error: "Use POST to save this activity." }, 405, origin);
  }
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send the activity result as JSON." }, 415, origin);
  }

  const authorization = req.headers.get("authorization") ?? "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse({ error: "Sign in as a student to save this result." }, 401, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const serverSecretKey = getServerSecretKey();
  if (!supabaseUrl || !publishableKey || !serverSecretKey) {
    return jsonResponse({ error: "The activity save service is not configured." }, 503, origin);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "The activity result was not valid." }, 400, origin);
  }
  const input = body && typeof body === "object" && !Array.isArray(body)
    ? body as Record<string, unknown>
    : {};
  const attemptId = typeof input.attempt_id === "string" ? input.attempt_id : "";
  const answers = input.answers;
  const durationSeconds = input.duration_seconds;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId) ||
    !Array.isArray(answers) || answers.length !== correctAnswers.length ||
    !answers.every((answer, index) => typeof answer === "string" && answerChoices[index].includes(answer)) ||
    !Number.isInteger(durationSeconds) || Number(durationSeconds) < 0 || Number(durationSeconds) > 3600) {
    return jsonResponse({ error: "The activity result was not valid." }, 400, origin);
  }

  const supabaseClient = createClient(supabaseUrl, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${tokenMatch[1]}` } },
  });
  const { data: authData, error: authError } = await supabaseClient.auth.getUser(tokenMatch[1]);
  if (authError || !authData.user) {
    return jsonResponse({ error: "Your sign-in is invalid or has expired." }, 401, origin);
  }

  const { data: profile, error: profileError } = await supabaseClient
    .from("profiles")
    .select("id, role, school_id")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError || !profile || profile.role !== "student") {
    return jsonResponse({ error: "Only a signed-in student can save this result." }, 403, origin);
  }

  const { data: student, error: studentError } = await supabaseClient
    .from("students")
    .select("id, school_id")
    .eq("auth_user_id", authData.user.id)
    .maybeSingle();
  if (studentError || !student || student.school_id !== profile.school_id) {
    return jsonResponse({ error: "This student account is not linked to a student record." }, 403, origin);
  }

  const adminClient = createClient(supabaseUrl, serverSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: activity, error: activityError } = await adminClient
    .from("activities")
    .select("id")
    .eq("id", activityId)
    .maybeSingle();
  if (activityError || !activity) {
    return jsonResponse({ error: "Whispering Forest is not ready to save results yet." }, 503, origin);
  }

  const correctCount = answers.reduce(
    (count: number, answer: string, index: number) => count + (answer === correctAnswers[index] ? 1 : 0),
    0,
  );
  const { data: existingAttempt, error: existingError } = await adminClient
    .from("activity_attempts")
    .select("id, student_id, activity_id, correct_count, question_count")
    .eq("id", attemptId)
    .maybeSingle();
  if (existingError) {
    return jsonResponse({ error: "We could not save this result. Please try again." }, 503, origin);
  }
  if (existingAttempt) {
    if (existingAttempt.student_id !== student.id || existingAttempt.activity_id !== activityId) {
      return jsonResponse({ error: "This activity result could not be saved." }, 409, origin);
    }
    return jsonResponse(attemptResponse(existingAttempt), 200, origin);
  }

  const { data: savedAttempt, error: saveError } = await adminClient
    .from("activity_attempts")
    .insert({
      id: attemptId,
      school_id: student.school_id,
      student_id: student.id,
      activity_id: activityId,
      recorded_by: authData.user.id,
      correct_count: correctCount,
      question_count: correctAnswers.length,
      duration_seconds: Number(durationSeconds),
    })
    .select("id, student_id, activity_id, correct_count, question_count")
    .maybeSingle();

  if (saveError || !savedAttempt) {
    if (saveError?.code === "23505") {
      const { data: retryAttempt } = await adminClient
        .from("activity_attempts")
        .select("id, student_id, activity_id, correct_count, question_count")
        .eq("id", attemptId)
        .maybeSingle();
      if (retryAttempt?.student_id === student.id && retryAttempt.activity_id === activityId) {
        return jsonResponse(attemptResponse(retryAttempt), 200, origin);
      }
    }
    return jsonResponse({ error: "We could not save this result. Please try again." }, 503, origin);
  }

  return jsonResponse(attemptResponse(savedAttempt), 200, origin);
});
