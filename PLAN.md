# First Grade Literacy Companion — Project Plan

## Goal

Build a small, child-friendly literacy practice app for first-grade students, with teacher tools and a school-wide administrator view. Use demo student records only during development.

## Initial architecture

- **Frontend:** React with Vite. Keep student activities and teacher/admin screens in one app, with role-aware navigation.
- **Backend services:** Supabase Auth for staff sign-in and Supabase Postgres for application data.
- **Authorization:** Store each staff member's role and school membership in a profile table. Enforce access in Supabase Row Level Security (RLS), not only in the UI.
- **Student access:** First version has no student accounts. Teachers launch activities for demo/student records from their class view.
- **Audio:** Begin with browser text-to-speech for selected vocabulary words; this avoids managing audio files in the first version.
- **Deployment:** Build the frontend for GitHub Pages into `docs/` and publish from the `main` branch without GitHub Actions. Keep Supabase configuration in local environment variables.

## Minimum data model

1. **schools** — school name and ID; provides the boundary for school-wide admin reporting.
2. **profiles** — one row per Supabase Auth user, with `school_id`, display name, and role (`teacher` or `admin`). The Auth user ID is the profile ID.
3. **classes** — school, teacher owner, and class name.
4. **students** — class, display name or demo label, and optional avatar choice. Use fictional data only.
5. **activities** — title, activity type, prompt/content, target vocabulary, and optional audio text.
6. **class_assignments** — class, activity, assigning teacher, and optional due date/active state.
7. **activity_attempts** — student, activity, start/end or duration, correct count, question count, and completion time. Derive success rate from counts rather than storing a second source of truth.

Use UUID primary keys and foreign keys. Add `school_id` where it makes school scoping and RLS policies clearer. Avoid storing sensitive student information; demo records should use fictional names or labels.

## Role permissions

- **Teacher:** Can view and manage classes they own, their class's student records, assignments, and attempts. RLS should verify the authenticated profile is the class's `teacher_id` (and the school matches).
- **School administrator:** Can view teacher profiles, classes, assignments, and progress for their own school to compare classes. RLS should scope every read by the admin's `school_id`. The initial version does not need admin write access to teacher-owned class content.
- **Both roles:** Can read their own profile. Users must not be able to grant themselves the admin role; admin provisioning is handled through trusted setup, not a public role-selection form.

## Development phases

1. **Project foundation:** React/Vite scaffold, safe environment-file conventions, README, and layout — complete.
2. **Supabase foundation:** Schema, RLS, frontend client, teacher/admin authentication, dashboards, and teacher signup/profile-trigger code are implemented. Signup trigger application and testing remain.
3. **Teacher workflow:** Demo classes, fictional students, and literacy score entry are implemented. Activity assignment work may remain.
4. **Student practice:** Reading/vocabulary activities, browser audio support, points/stickers, and attempt tracking remain.
5. **Administrator reporting:** School-scoped teacher/class progress dashboard is implemented; final live access checks remain.
6. **AI site assistant:** Signed-in UI, `site-assistant` Edge Function, REALLMS connection, and prompt guardrails are implemented, deployed, and reported working.
7. **Polish and deploy:** GitHub Pages uses `main` / `docs`; the current build is rebuilt and pushed with this submission. Final live verification remains.

## Completed Tasks on This Submission

- [x] Verified the existing Teacher and School Admin authentication flows and role-specific access.
- [x] Added a **Create account** option using Supabase Auth `signUp`.
- [x] Added database trigger code to create each new profile in Demo School with the fixed `teacher` role. The SQL is present; applying and testing it in Supabase remains.
- [x] Kept admin role creation out of frontend signup; profile RLS still blocks client profile inserts and updates.
- [x] Added the signed-in-only Site Assistant panel using `supabase.functions.invoke`.
- [x] Created and deployed the `site-assistant` Edge Function, connected it to IU REALLMS using Edge Function secrets, and added the site-only prompt guardrails. The assistant and guardrails were reported working.
- [x] Added safe provider status/error diagnostics without logging prompts, credentials, keys, or response bodies.
- [x] Verified `npm run build` succeeds and rebuilt the GitHub Pages `docs` output for this push.
- [x] Kept `.env.local`, `.vscode/`, and secret/service-role credentials out of the Git changes. The frontend uses only the configured public Supabase client key.

## Remaining Tasks

- [ ] Apply the signup trigger SQL to the existing Supabase database and test signup.
- [ ] Verify a new signup receives a profile with `teacher` role and Demo School membership.
- [ ] Finish the teacher activity assignment workflow if it is required for the submission.
- [ ] Build student reading/vocabulary practice activities, browser audio support, rewards, and attempt tracking.
- [ ] Complete the unit economics calculation.
- [ ] Verify the final GitHub Pages deployment, including signup and the Site Assistant.
- [ ] Record the final video walkthrough.
