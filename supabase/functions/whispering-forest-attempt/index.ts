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

const activities: Record<string, { answerChoices: string[][]; correctAnswers: string[] }> = {
  "a2073b55-2a0c-4d45-a385-b3af21ca3015": {
    answerChoices: [["flame", "fish", "glad"], ["SH", "CH", "TH"], ["tree", "dream", "chair"], ["CH", "SH", "TH"], ["glad", "blanket", "crab"]],
    correctAnswers: ["flame", "SH", "tree", "CH", "blanket"],
  },
  "b3c93096-48a1-44f5-835a-afe98af23f12": {
    answerChoices: [["gate", "height", "eat"], ["kite", "late", "lift"], ["shoe", "blow", "bug"], ["chain", "thin", "trail"], ["leap", "slip", "slow"]],
    correctAnswers: ["gate", "kite", "shoe", "chain", "leap"],
  },
  "ce47e582-b114-442d-81db-872e3b20a66f": {
    answerChoices: [["SH", "CH", "TH"], ["CH", "SH", "T"], ["TH", "F", "CH"], ["ND", "NT", "MD"], ["ST", "SK", "SP"]],
    correctAnswers: ["SH", "CH", "TH", "ND", "ST"],
  },
  "d0521028-3098-4f9f-bdf3-09b81eac03a7": {
    answerChoices: [["TH", "SH", "CH"], ["short A", "short I", "long A"], ["night", "bring", "brick"], ["SH", "CH", "TH"], ["sled", "star", "skip"]],
    correctAnswers: ["TH", "short A", "night", "SH", "star"],
  },
  "4b0aa1d2-91c3-4e76-8a2d-0c7e92c41801": {
    answerChoices: [["Where", "When", "Which"], ["were", "where", "wear"], ["so", "but", "if"], ["already", "almost", "never"], ["their", "there", "they’re"]],
    correctAnswers: ["Where", "were", "so", "already", "their"],
  },
  "4b0aa1d2-91c3-4e76-8a2d-0c7e92c41802": {
    answerChoices: [["patient", "careless", "noisy"], ["prepared", "puzzled", "sleepy"], ["curious", "bored", "careless"], ["proud", "confused", "impatient"], ["relieved", "careless", "lonely"]],
    correctAnswers: ["patient", "prepared", "curious", "proud", "relieved"],
  },
  "4b0aa1d2-91c3-4e76-8a2d-0c7e92c41803": {
    answerChoices: [["became less wide", "became brighter", "grew softer"], ["a sudden strong wind", "a quiet rain", "a patch of sunlight"], ["looked quickly", "listened closely", "walked slowly"], ["moved slowly with the air", "dropped straight down", "spun in one place"], ["slightly wet", "very dry", "frozen solid"]],
    correctAnswers: ["became less wide", "a sudden strong wind", "looked quickly", "moved slowly with the air", "slightly wet"],
  },
  "4b0aa1d2-91c3-4e76-8a2d-0c7e92c41804": {
    answerChoices: [["their", "there", "they’re"], ["careful", "silly", "sleepy"], ["strong", "tiny", "wet"], ["because", "unless", "before"], ["to protect the plants from cold", "to help them get more sunlight", "to make the soil wetter"]],
    correctAnswers: ["their", "careful", "strong", "because", "to protect the plants from cold"],
  },
  "6f8e0001-2026-4a00-9000-000000000001": {
    answerChoices: [["tub", "tab", "tan"], ["dog", "dig", "dug"], ["hen", "han", "hun"], ["cat", "cot", "cut"], ["pig", "pag", "pug"]],
    correctAnswers: ["tub", "dog", "hen", "cat", "pig"],
  },
  "6f8e0002-2026-4a00-9000-000000000002": {
    answerChoices: [["ship", "shup", "sip"], ["blume", "bloom", "broom"], ["crab", "crabb", "crabbe"], ["three", "thre", "there"], ["stretch", "strech", "stretsh"]],
    correctAnswers: ["ship", "bloom", "crab", "three", "stretch"],
  },
  "6f8e0003-2026-4a00-9000-000000000003": {
    answerChoices: [["bick", "bike", "biik"], ["snale", "snail", "snael"], ["meet", "meat", "mete"], ["leef", "leaf", "leafe"], ["bote", "boat", "boot"]],
    correctAnswers: ["bike", "snail", "meet", "leaf", "boat"],
  },
  "6f8e0004-2026-4a00-9000-000000000004": {
    answerChoices: [["here", "hear", "heer"], ["write", "right", "rite"], ["whale", "wail", "wale"], ["boet", "boat", "bote"], ["bred", "bread", "bredd"]],
    correctAnswers: ["hear", "write", "whale", "boat", "bread"],
  },
};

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
  attempt: { id: string; activity_id: string; correct_count: number; question_count: number },
): Record<string, unknown> {
  return {
    attempt_id: attempt.id,
    activity_id: attempt.activity_id,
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
  const activityId = typeof input.activity_id === "string" ? input.activity_id : "";
  const activityConfig = activities[activityId];
  const answers = input.answers;
  const durationSeconds = input.duration_seconds;
  if (!activityConfig || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId) ||
    !Array.isArray(answers) || answers.length !== activityConfig.correctAnswers.length ||
    !answers.every((answer, index) => typeof answer === "string" && activityConfig.answerChoices[index].includes(answer)) ||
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
    return jsonResponse({ error: "This Reading Quest activity is not ready to save results yet." }, 503, origin);
  }

  const correctCount = answers.reduce(
    (count: number, answer: string, index: number) => count + (answer === activityConfig.correctAnswers[index] ? 1 : 0),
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
      question_count: activityConfig.correctAnswers.length,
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
