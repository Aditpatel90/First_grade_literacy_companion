# First Grade Literacy Companion — Project Plan

## Goal

Build a small, child-friendly literacy practice app for first-grade students, with teacher tools and a school-wide administrator view. Use demo student records only during development.

## Initial architecture

- **Frontend:** React with Vite. Keep student activities and teacher/admin screens in one app, with role-aware navigation.
- **Backend services:** Supabase Auth for staff sign-in and Supabase Postgres for application data.
- **Authorization:** Store each staff member's role and school membership in a profile table. Enforce access in Supabase Row Level Security (RLS), not only in the UI.
- **Student access:** First version has no student accounts. Teachers launch activities for demo/student records from their class view.
- **Audio:** Begin with browser text-to-speech for selected vocabulary words; this avoids managing audio files in the first version.
- **Deployment:** Build the frontend for GitHub Pages after the app works locally. Keep Supabase configuration in local environment variables and configure deployment values through the hosting workflow when needed.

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
- **Both roles:** Can read their own profile. Users must not be able to grant themselves the admin role; admin provisioning should be handled through trusted setup, not a public signup form.

## Development phases

1. **Project foundation:** Create Vite React app, Git ignore rules for `.env` and `.env.local`, safe `.env.example`, README, and basic layout.
2. **Supabase foundation (in progress):** Configure the frontend Supabase client and local environment variables; next create the schema and seed fictional demo data. Authentication is a later task within this phase.
3. **Teacher workflow:** Add teacher sign-in, class/student list, activity library, and assignment controls with teacher-scoped RLS.
4. **Student practice:** Build a simple reading/vocabulary activity, browser audio support, points/stickers, and attempt tracking.
5. **Administrator reporting:** Add school-scoped dashboard for teachers/classes and progress comparisons, protected by admin RLS policies.
6. **Polish and deploy:** Check responsive, child-friendly screens and accessibility; document setup; publish the frontend on GitHub Pages from `main` / `docs` without GitHub Actions.

## Current status

- [x] Inspect the project directory.
- [x] Propose a simple architecture, minimum tables, role boundaries, and phases.
- [x] Create initial planning and setup documentation.
- [x] Build the project foundation: React/Vite scaffold, safe environment-file conventions, and starter page.
- [ ] Configure the Supabase frontend client and local environment variables (in progress).
- [x] Prepare GitHub Pages publishing from `main` / `docs` with the repository base path; no Actions workflow is used.
- [ ] Select `main` / `docs` in GitHub Settings → Pages and verify the published URL.

## Next step

Next, push the Pages-ready build, select `main` / `docs` in GitHub Settings → Pages, and verify the site URL there. Continue database and authentication work separately; never put a service-role key in frontend code.
