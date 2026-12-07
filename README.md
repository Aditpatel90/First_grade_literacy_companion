# Little Book Club — First Grade Literacy Companion

Little Book Club is a literacy practice website made for the I400-Vibe and AI Programming course at Indiana University. It is designed for first-grade students, their teachers, and school principals. Students use Reading Quest to practice reading skills through short, game-like activities. Teachers can manage classes and students and review saved progress. Principals can view teachers, classes, students, and progress for their school.

**Repository:**
https://github.com/Aditpatel90/First_grade_literacy_companion

**Live Website:**
https://Aditpatel90.github.io/First_grade_literacy_companion/ 

**Accessibility report:** [WCAG.md](WCAG.md)

## What people can do

- **Students:** Sign in with a teacher-created username and PIN. Play six Reading Quest worlds: Whispering Forest (phonics), Word Ocean (vocabulary and sight words), Space Spelling Station, Story Castle (comprehension), Adventure Island (sentence building), and the mixed-skill Final Challenge. Students can hear questions with browser text-to-speech and earn stars as they play.
- **Teachers:** Sign in with email and password, create classes and student accounts, and view student activity and saved Reading Quest progress. The AI Student Progress Coach can suggest practice based on available saved results.
- **Principals:** Sign in with a school-admin account provisioned by the project administrator. View school-scoped information by moving from teachers to classes, students, and their progress.

## Trying the app

- **Teacher:** Choose Teacher on the sign-in page. Use Create Account to register a teacher account, or sign in with an existing one.
- **Student:** A teacher creates the student's account from the teacher dashboard by entering a fictional display name, class, username, and PIN. Then choose Student and sign in with that username and PIN. Students cannot create their own accounts.
- **Principal:** Use a principal account provisioned by the project administrator. There is no public principal sign-up option.

Use fictional student information for demonstrations. No shared passwords or student PINs are published in this repository.

For local development, run `npm install`, create an untracked `.env.local` using the variable names in `.env.example`, and set up the Supabase project. Then run `npm run dev`. The repository's Supabase setup SQL, migrations, and Edge Functions are in the `supabase/` folder.

## How it is built

- **React and Vite** power the website and its production build.
- **Supabase Auth and Postgres** handle sign-in and application data. Row Level Security (RLS) policies help limit data access by role, class, and school.
- **Supabase Edge Functions** run protected server-side work, including student username/PIN sign-in, student account creation, activity scoring, and AI requests.
- **AI features:** The Site Assistant explains how to use the website. The Student Progress Coach uses retrieved saved activity results to help a teacher think about practice. AI provider credentials stay in server-side secrets; the browser uses only the public Supabase client configuration.
- **GitHub Pages** hosts the frontend from the repository's `main` branch and `docs/` folder.
- **Vitest** runs the project's unit tests with `npm test`.

## Security and accessibility work

The project uses database RLS policies for role and school/class access, and server-side functions check authorization for sensitive actions such as student account creation and activity scoring. The app also includes a keyboard skip link and an AI-assisted source-code review of potential WCAG Level A issues. These are project safeguards and review work, not a security audit or accessibility certification.

## Known Issues / Limitations

- AI responses can be wrong, incomplete, or miss the teacher's intent. Please review suggestions before using them.
- The Progress Coach uses saved Reading Quest results available to it (currently the Whispering Forest and Word Ocean activities). It does not know a student's full real-world context and should not replace teacher judgment.
- Student-login rate limiting is held in memory by an Edge Function instance. It is not a durable shared limit across all instances, so it may not consistently stop repeated attempts if requests reach different instances.
- Read-aloud uses browser/device text-to-speech. Available voices and behavior vary by browser and device.
- The app was tested mainly on the development browser/device setup. Other browsers, devices, and screen sizes may have edge cases.
- The Vite production build reports a bundle-size warning. The build still completes successfully.
- The detailed Teacher progress report currently focuses on Whispering Forest and Word Ocean, even though the other Reading Quest worlds also save activity attempts.

## GitHub Pages build

The Vite base path is `/i400VibeFa26/aditpate_first-grade-literacy-vibe/`. Run `npm run build` to update `docs/`, then publish that folder from `main` using the repository's **Settings → Pages** configuration.
