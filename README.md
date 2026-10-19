# First Grade Literacy Companion

A college full-stack project concept for helping first-grade students practice reading and vocabulary, while giving teachers and school administrators useful progress views.

## Planned features

- Reading and vocabulary activities with audio support for difficult words
- Simple points and sticker rewards
- Teacher tools for managing classes, students, and assigned activities
- Progress tracking based on practice time and activity results
- A school administrator dashboard for viewing teachers, classes, and school-wide comparisons

## Planned technology

- React and Vite for the frontend
- Supabase Auth for teacher and administrator sign-in
- Supabase Postgres with Row Level Security (RLS) for application data and access control
- GitHub Pages for frontend hosting

## Roles and data

Teachers manage only their own classes and students. School administrators can view classes and progress within their school. The first version will use fictional demo student records and will not create student login accounts.

See [PLAN.md](PLAN.md) for the proposed architecture, data tables, permission boundaries, and development phases.

## Local setup

The app scaffold and Supabase connection are not set up yet. The planned setup will use a local `.env.local` file, which must not be committed. A future `.env.example` will contain placeholder names only—never real credentials.

Do not put passwords, API secrets, or Supabase service-role keys in source files or Git. Frontend code must use only values intended to be public; access to data must be enforced with Supabase RLS policies.

## Project status

The React/Vite foundation and Supabase client configuration are in place. GitHub Pages build output is prepared; publishing remains pending the repository Pages setting.

## GitHub Pages deployment

This project is configured for branch-based GitHub Pages publishing without GitHub Actions. Vite builds the site into `docs/` and uses the repository path `/i400VibeFa26/aditpate_first-grade-literacy-vibe/` for generated asset URLs.

To publish an update, run `npm run build`, commit the generated `docs/` files to `main`, and push `main`. In the repository, open **Settings → Pages** and choose **Deploy from a branch**, branch **main**, folder **/docs**, then save.

GitHub Enterprise Server's default Pages hostname depends on the instance's Pages configuration. Check the site address shown under **Settings → Pages** after publishing.
