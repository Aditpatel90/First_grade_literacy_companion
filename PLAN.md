# First Grade Literacy Companion — Project Plan

## Product direction

Redesign the app around three authenticated roles and the Reading Quest student experience.

- **Student:** signs in with a child-friendly username and PIN, then sees only their own Reading Quest, progress, rewards, and profile.
- **Teacher:** sees only assigned classes, can open a class, review students and their Reading Quest progress, create student accounts, and will eventually manage PIN resets.
- **Admin / principal:** sees teachers in their school and drills down teacher → class → student → detailed literacy progress.
- Keep the existing visual identity and build the student game only after identity, account provisioning, and access boundaries are established.

Reading Quest worlds:
- Whispering Forest — Phonics
- Word Ocean — Vocabulary and Sight Words
- Space Spelling Station — Spelling
- Story Castle — Reading Comprehension
- Adventure Island — Sentence Building
- Final Challenge — mixed literacy skills

The student route has four tested five-question Whispering Forest trails and four tested five-question Word Ocean rounds. Progress restores from the existing activity-attempt records; no new progress tables were added. Space Spelling is a preview after Ocean Challenge, but it and the later worlds have no activities yet.

## Current implementation inspected

- React/Vite app is in `src/App.jsx`; the Supabase browser client is in `src/lib/supabase.js`.
- Staff sign in uses Supabase Auth email/password. The app reads `profiles` after login and chooses teacher or admin dashboard from `profile.role`.
- Public `signUp` currently creates a teacher profile through an Auth trigger. The trigger assigns Demo School and the fixed teacher role. Admins are provisioned by trusted setup; profile mutations have no client policies.
- The current `profiles.role` constraint allows only `teacher` and `admin`.
- `classes.teacher_id` assigns each class to one teacher. Teacher queries filter on that field. The Teacher and Principal dashboards now support class → student → progress navigation; Principal data stays school-scoped.
- `students` already stores class, school, display name, and avatar, but has no Auth user link or login name.
- `activity_attempts` already links a student, activity, recorder, correct count, question count, duration, and completion time. The current practice quiz writes attempts, but the current demo score form can also create attempts without an activity.
- `activities` has `activity_type` and target vocabulary but no explicit literacy-skill field.
- Existing RLS scopes classes to their teacher or school admin, students to their teacher's classes or school admin, and attempts to the student's teacher or school admin. It has no student-self policies.
- The teacher-launched vocabulary quiz remains a simple prototype. Student login opens Reading Quest; Whispering Forest and Word Ocean each have four deployed and tested sequential rounds. Space Spelling is a preview only; the later worlds still have no question banks.
- `PLAN.md` previously described the two-role model and no-student-login plan; this revision replaces that direction.

## Proposed schema

### Smallest migration for student identity and secure role routing

1. Replace the `profiles.role` check constraint to allow `student` in addition to `teacher` and `admin`. Keep profile writes unavailable to browser users.
2. Add nullable `students.auth_user_id uuid unique references auth.users(id) on delete set null`. Existing demo student rows remain valid and can be linked gradually.
3. Add a normalized, unique student login name. For the initial single-school demo, make the normalized username unique across students. If multiple schools need independent username namespaces, require a school code at login and make uniqueness `(school_id, normalized_username)`.
4. Update the Auth profile trigger so ordinary public signups still become teachers, while only a trusted server-created Auth user can be provisioned as a student. Never trust `raw_user_meta_data` or a frontend role field for this decision; only trusted server-controlled `app_metadata` may carry provisioning claims. Keep admin role assignment trusted and separate.
5. Keep `activity_attempts` as the progress record. Do not add a duplicate progress table.

A later small reporting migration should add a constrained `activities.skill` field (phonics, vocabulary, sight_words, spelling, comprehension, sentence_building, or mixed) so teacher/admin progress can group existing attempts by skill. Historical attempts with no `activity_id` remain overall-only until associated with an activity.

Do not add a rewards, badges, world-unlock, avatar, or question-response table in the identity migration. Add focused tables only when the game design demonstrates that the existing `students.avatar`, `activities`, `class_assignments`, and `activity_attempts` cannot represent the required data.

## Proposed child-friendly username + PIN authentication

Supabase Auth password sign-in expects an Auth identity such as an email or phone; the app should not create a separate custom JWT system. Use an Edge Function as a narrow login bridge:

1. A student enters username and PIN (and, if usernames are school-scoped, a short school code).
2. The function validates input, applies per-IP and per-username throttling, and returns the same generic error for an unknown username or wrong PIN.
3. The function looks up the student's server-created Auth identity and maps the username to a synthetic, non-deliverable Auth email. That email is not shown to the child and is not treated as a credential.
4. The function calls Supabase Auth's password-token endpoint using the supplied PIN and the synthetic email, then returns the normal Supabase session to the app. The app installs it with Supabase Auth session handling; subsequent database requests carry the student's real Supabase JWT and are checked by RLS.
5. Use a PIN long enough for the configured Auth password policy (at least six digits for the first version), enforce Auth/IP throttling plus a per-username limit, keep responses non-enumerating, and provide teacher-controlled PIN reset. Never log PINs or return account-existence details.

A trusted, authenticated Edge Function creates student Auth users. It must verify the caller is a teacher and that the target student belongs to one of that teacher's classes before using the server-only Supabase secret key to create the Auth user, profile, and student link. The secret key never reaches React. The trigger must distinguish server-provisioned student identities from public teacher signups using trusted app metadata only.

This keeps identity verification in Supabase Auth and lets RLS see a standard authenticated student. A custom username/PIN lookup by itself must never grant database access or mint a hand-built JWT.

## Proposed role flows

- **Student:** username + PIN login through the student login Edge Function → ordinary Supabase Auth session → load the student's `profile` → student-only app route with own assignments, own attempts/progress, rewards, and profile. Sign out returns to student login.
- **Teacher:** existing email/password Supabase Auth login and teacher signup continue → teacher profile → own classes by `classes.teacher_id` → open class → students → per-activity Reading Quest progress. The account-management Edge Function creates student logins after verifying class ownership; teacher-managed PIN resets remain future work.
- **Admin / principal:** existing email/password Supabase Auth login and trusted admin profile provisioning continue → admin profile → teachers filtered to the same `school_id` → selected teacher's classes → selected class's students → selected student's attempts grouped by skill. No public admin signup or role selection.

The app should expose clearly separated staff and student entry points (or an explicit role choice before login). Role choice is navigation only; authorization always comes from the authenticated profile and RLS.

## RLS changes needed

- Preserve current teacher/admin school and ownership checks and preserve the no-client-write rule for profile roles.
- Add a student self-read policy for the linked row only: `students.auth_user_id = auth.uid()`. Do not let students list classmates or update their own class, school, username, or Auth link.
- Keep teacher class/student access tied to `classes.teacher_id = auth.uid()`; keep admin access constrained to `private.current_school_id()`.
- Add student self-read for attempts where `activity_attempts.student_id` is the student's linked student row. Teacher and admin read policies remain as they are, with their existing scope.
- If students read assignments directly, allow only assignments for their own linked student's class and school. Limit activity access to assigned/available content if activities later contain unpublished material.
- Do not allow the browser to write scores, role, PIN data, or rewards directly. Prefer a trusted Edge Function to validate completed answers and write authoritative attempts/rewards. If a client write is temporarily allowed, restrict it to the authenticated student's own row and do not treat client-supplied scores as trusted for progression.
- Add narrowly scoped `private.current_student_id()` / role helper logic as needed. Keep helpers non-public and safe from RLS recursion.
- Test each role with positive and negative access cases, including cross-teacher, cross-student, and cross-school reads/writes.

## Teacher and admin navigation plan

- Keep `classes.teacher_id` as the single teacher owner for this version; no join table is needed unless classes must be co-taught.
- Teacher dashboard loads only their classes. Selecting a class filters students by `students.class_id`; selecting a student shows the latest attempt for each registered Forest/Ocean activity. Skill tags and broader skill summaries remain future work.
- Admin dashboard loads same-school teacher profiles. Selecting a teacher filters classes by `teacher_id`; selecting a class filters students by `class_id`; selecting a student loads the detailed attempts and literacy-skill breakdown.
- Database RLS remains the security boundary. UI filters improve navigation but do not replace RLS.

## Implementation phases

### Phase 1 — Discovery and architecture (this submission)

- [x] Inspect React app, Supabase client, Auth/signup flow, schema, RLS policies, and current plan.
- [x] Document current-vs-target roles, the student username/PIN design, existing data reuse, minimal migration, RLS work, and delivery phases.
- [x] Leave database and game code unchanged.

### Phase 2A — Role schema and student data access (completed)

- [x] Apply `supabase/migrations/20261109000000_student_role_support.sql` for the student role, optional username/Auth link, teacher-only public signup profile trigger, unique student links, and student self-read policies.
- [x] Apply `supabase/migrations/20261109010000_student_own_class_read.sql` so a student can read their own class name without seeing classmates.
- [x] Preserve existing teacher-owned class access and same-school principal access.

### Phase 2B — Teacher-created student accounts (completed)

- [x] Add the teacher dashboard **Create Login** flow and `student-account` Edge Function.
- [x] Create a student Auth identity server-side, link it to the correct student row, and assign the `student` profile at the student's school.
- [x] Verify in Supabase that a created student has an Auth user, `student` profile, username, and matching `auth_user_id`.
- [ ] Test duplicate username, unauthorized teacher, and account cleanup failure cases.
- [ ] Add a trusted server-side PIN reset flow.

### Phase 2C — Three-role authentication and routing (completed)

- [x] Add Student username + PIN login through `student-login`, verify the Auth user is linked to a student with role `student`, and establish the regular Supabase session.
- [x] Keep Teacher email + password login and teacher-only Create Account; verify the teacher role before opening the teacher dashboard.
- [x] Keep Principal email + password login, verify the admin role before opening the school dashboard, and omit Create Account from this portal.
- [x] Test Student, Teacher, Principal, and wrong-portal login behavior.
- [x] Show the student their display name, username, and class with a “Reading Quest coming next” message.
- [ ] Verify cross-student and cross-school RLS denial cases separately.

### Phase 3 — Role-aware navigation and reporting (in progress)

- [x] Add separate Student, Teacher, and Principal login entry points. Student uses username + PIN; staff retain email + password; portal role checks run before the staff dashboard is shown. Public Create Account appears only under Teacher.
- [x] Add a basic student home showing the linked student's name, username, class, and “Reading Quest coming next.” No Reading Quest worlds were added.
- [x] Add an additive migration for a student to read only their own class row, needed to show the class name.
- [x] Deploy `student-login` with gateway JWT verification disabled and apply the student class-read migration; the user confirmed all three login portals work.
- [x] Build teacher class → student navigation while preserving teacher ownership and the existing RLS boundary.
- [x] Build the Principal teacher → class → student → progress drilldown using existing school-scoped teacher profiles, classes, students, and attempts.
- [x] Show student name, class, latest score, recorded attempt history, and an overall accuracy average when attempts exist.
- [x] User tested the Principal → Teacher → Class → Student flow and confirmed the Principal remains limited to their own school. Existing same-school RLS policies remain the database security boundary; no new tables or policy changes were needed.
- [ ] Add the `activities.skill` taxonomy and skill-level attempt summaries.
- [x] Test profile loading and role routing for the three login portals and wrong-portal protection.
- [ ] Test cross-school RLS denial and historical attempt edge cases with separate accounts.

#### Principal dashboard drilldown (completed)

- [x] Principal sees school teachers, opens a teacher's classes, opens a class's students, and opens each student's progress details.
- [x] Student details reuse existing records for latest score, past attempts, and overall average.
- [x] Confirm the Principal view is restricted to the Principal's school.

#### Teacher progress drilldown (complete)

- [x] Add Teacher class → student → literacy progress navigation for the deployed Forest and Ocean activities.
- [x] Show latest attempt score, score out of the question count and percentage, stars, completion state, and latest completion date for each activity.
- [x] Derive overall average, total stars, unique completed activities, and current Reading Quest progress from existing activities and attempts; show unfinished activities as “Not completed yet.”
- [x] Use the most recent attempt per activity in the main progress list so retries do not duplicate activities.
- [x] Test the Teacher class → student flow, saved Forest/Ocean progress, unfinished activities, multiple attempts, and latest-attempt score selection with a teacher account (user-confirmed).

#### Teacher attempt mutation RLS hardening (migration applied; policy definitions verified)

- [x] Tighten teacher attempt update/delete policies so both the existing attempt (for update) and resulting attempt must belong to a student currently in a class owned by that teacher.
- [x] Add `supabase/migrations/20261130000000_scope_teacher_attempt_mutations.sql` and keep the matching baseline policies in `supabase/setup.sql` consistent.
- [x] Preserve existing admin/student policies; this change adds no admin or student attempt mutation policy.
- [x] Apply the migration and verify the teacher UPDATE policy has both `qual` and `with_check`, and the teacher DELETE policy is active (user-confirmed in Supabase).
- [ ] Complete behavior checks proving own-class update/delete succeeds, another teacher's class is denied, and admin/student access remains unchanged.

#### AI Student Progress Coach (complete)

- [x] Add a teacher-only coach panel to the Teacher student-progress page with a question field, Ask AI button, loading state, answer, and friendly error state.
- [x] Add `supabase/functions/student-progress-coach/index.ts`; it verifies the signed-in teacher and class ownership, then retrieves the latest attempt for each existing Forest and Word Ocean activity through the teacher's RLS-scoped session.
- [x] Send only the teacher's question and latest activity score/date summaries to REALLMS using the existing server-side `VLLM_*` secrets; do not expose provider credentials in React.
- [x] Reuse the existing `students`, `classes`, `activities`, and `activity_attempts` tables; no migration or MCP is needed.
- [x] Deploy `student-progress-coach` with JWT verification enabled and test it successfully (user-confirmed).

#### Remaining role reporting work

- [ ] Add literacy-skill tags and skill-level summaries for Phonics, Vocabulary, Spelling, Reading, and Comprehension.
- [ ] Test cross-school RLS denial and historical attempt edge cases with separate accounts.

### Phase 4 — Student account management

- [x] Let teachers create student accounts only for students in their own classes.
- [x] Combine student display name, class, username, and PIN into one Teacher dashboard submission; create the student row under existing RLS, then use `student-account` for server-validated Auth creation/linking. If the account result cannot be confirmed, keep the row visible and guide the teacher to check the student card before retrying (user-tested).
- [ ] Add teacher-managed username/PIN reset and clear account status feedback.
- [ ] Avoid displaying or retrieving a student's PIN after creation/reset.

### Phase 5 — Reading Quest game

- [x] Replace the student home screen with the Reading Quest map shell while keeping the teacher-launched practice prototype separate.
- [x] Show the six themed worlds in an adventure path, unlock Whispering Forest first, and lock later worlds until the previous world is completed.
- [x] Add the student's display name/avatar, zero-state star total, rewards shelf, and a back-to-map option for world previews.
- [x] Restore stars and the Forest badge from existing `activity_attempts`; no new progress table is used.
- [x] Build four five-question Whispering Forest trails: Beginning Sounds, Rhyming Words, Ending Sounds, and a mixed Forest Challenge.
- [x] Unlock each trail after completing the previous trail; mark the Forest complete and unlock Word Ocean only after the Forest Challenge is completed.
- [x] Keep each new round's questions one at a time with large choices, progress, text-to-speech, immediate feedback, and a results screen with stars.
- [x] Register the four rounds in the existing `activities` table with `supabase/migrations/20261109030000_whispering_forest_levels.sql`.
- [x] Extend the authenticated `whispering-forest-attempt` Edge Function to validate each trail's five answers and save to the existing `activity_attempts` table.
- [x] Load saved attempts for all four activity IDs to restore stars, completed trails, Forest completion, badge, and the next-world unlock.
- [x] Apply the original activity migration, deploy the original result-saving function, and test the first round, answer feedback, stars, Supabase save, map return, restored progress, Forest completion, and Word Ocean unlock as `player1` (user-confirmed).
- [x] Apply the four-level activity migration, deploy the updated result-saving function, and test every round, saved progress restoration, sequential unlocks, Forest completion, and Word Ocean unlock as `player1` (user-confirmed).
- [x] Verify the saved activity appears in the Teacher and Principal progress views (user-confirmed).
- [ ] Build the remaining four worlds with skill-aligned activities; Space Spelling is currently a preview only.
- [ ] Expand reward and avatar persistence beyond the first Forest completion.
- [x] Validate the Forest answer choices server-side before recording its attempt and awarding stars.
- [ ] Add adaptive difficulty with child-safe content to future activities.
- [ ] Extend trusted, server-validated attempt and reward handling to later game activities.
- [ ] Test with fictional student data and all three role views.

#### Whispering Forest — four-level progression (complete)

- [x] Complete and test the five-question phonics round as `player1`, including right/wrong feedback, star awards, database save, progress restoration, world completion, and next-world unlocking.
- [x] Keep the questions static and local; no AI question generation or other world activities were added.
- [x] Build the four-round sequence: Beginning Sounds → Rhyming Words → Ending Sounds → Forest Challenge.
- [x] Test the four-round sequence in Supabase as `player1` after applying the migration and deploying the updated Edge Function (user-confirmed).
- [x] Verify that re-login restores each completed trail and that only the completed Forest Challenge unlocks Word Ocean (user-confirmed).
- [x] Confirm the saved activity is visible in Teacher and Principal dashboards (user-confirmed).

#### Word Ocean — four-level progression (complete)

- [x] Build four five-question rounds: Sight Word Splash, Meaning Reef, Context Clues Cove, and Ocean Challenge.
- [x] Use the same one-question-at-a-time flow, read-aloud, feedback, stars, results, and saved-attempt progression as Whispering Forest.
- [x] Unlock Word Ocean after Forest Challenge, unlock each Ocean level in order, and unlock the Space Spelling preview only after Ocean Challenge.
- [x] Validate each Ocean answer on the server through the existing `whispering-forest-attempt` Edge Function; do not trust client-submitted scores.
- [x] Restore Forest and Ocean progress from the existing `activity_attempts` records without adding tables.
- [x] Apply `supabase/migrations/20261109040000_word_ocean_activities.sql`, deploy the updated `whispering-forest-attempt` function, and test each round and unlock in Supabase as `player1` (user-confirmed).
- [x] Confirm re-login restores Ocean progression and Teacher/Principal dashboards show the saved Ocean attempts (user-confirmed).

### Phase 6 — Deployment and final verification

- [ ] Rebuild GitHub Pages from the current React app and verify the configured Vite base path.
- [ ] Verify student login, teacher class access, admin drill-down, AI Site Assistant behavior, and RLS on the deployed site.
- [ ] Complete the final walkthrough and submission documentation.

### Peer feedback — student and classroom names (complete)

- [x] Apply the fictional student display-name migration and verify student login and saved Reading Quest progress still work (user-confirmed).
- [x] Add `supabase/migrations/20261116010000_literacy_class_names.sql` to rename Demo School `Class 1` and `Class 2` to `Reading Rockets` and `Literacy Explorers`, preserving class IDs and their linked records.
- [x] Make the Teacher's new-class placeholder a literacy-themed name.
- [x] Make Principal class cards show `0 students · No students enrolled yet` and show `No students enrolled yet.` when opening an empty class.
- [x] Apply the class-name migration and verify the Teacher and Principal dashboards show the renamed classes (user-confirmed).
- [x] Verify `Room 1` was removed when unused or clearly showed zero students when retained (user-confirmed).
- [x] Verify Student, Teacher, and Principal views, including saved Forest/Ocean progress and the Principal drill-down (user-confirmed).
- [x] Run the unit suite (2 tests passed) and production build.

## Existing project work

- [x] React/Vite app and GitHub Pages `main` / `docs` deployment.
- [x] Supabase teacher/admin auth profiles and school-scoped RLS foundation.
- [x] Teacher class and demo-student creation and basic score/attempt tracking.
- [x] Teacher-launched prototype vocabulary practice mode with browser speech, score, and sticker display. This is not yet the Reading Quest game.
- [x] Site Assistant UI and deployed Edge Function with REALLMS connection and scope guardrails (reported working).
- [x] Added and applied the separate student-role migration; the teacher confirmed existing student creation still works. No student account was created by that migration.
- [x] Added and tested teacher-facing student account creation with the `student-account` Edge Function; the user verified the Auth/profile/student links in Supabase.
- [x] Added and tested Student, Teacher, and Principal login, wrong-portal protection, the student home, and the `student-login` function.
- [ ] Verify public signup still creates only teacher profiles and verify all three roles' RLS boundaries in Supabase.
- [ ] Final browser verification, unit economics calculation, and video walkthrough remain outstanding.

## Files expected to change in later phases

- `PLAN.md` — roadmap and status.
- `supabase/migrations/*.sql` (or a clearly separated migration script) — student identity, role constraint, helpers, and RLS; later skill tagging.
- `supabase/functions/student-login/index.ts` — username/PIN login bridge.
- `supabase/functions/whispering-forest-attempt/index.ts` — validates and saves a completed Forest round using the existing student session and attempt table.
- `supabase/migrations/20261109030000_whispering_forest_levels.sql` — registers the new Forest trails in the existing activity catalog.
- `supabase/migrations/20261109010000_student_own_class_read.sql` — narrowly scoped student class-name read policy.
- `supabase/functions/student-account/index.ts` — teacher-authorized account creation and PIN reset.
- `src/lib/supabase.js` — session/client behavior only if the Edge Function session exchange needs a shared helper.
- `src/App.jsx` and new role-specific components — login entry points, role routing, teacher/admin drill-down, student profile/progress.
- `src/styles.css` and any new component styles — accessible, age-appropriate student screens.
- `README.md` — account provisioning and local/deployment instructions.
- `docs/` — rebuilt only after implementation phases are approved and ready to deploy.
