-- First Grade Literacy Companion demo schema and Row Level Security.
-- Run this once in Supabase Dashboard > SQL Editor as a project administrator.
-- Staff Auth users are created separately in Authentication > Users.
-- Their profile roles are assigned below by a trusted administrator in SQL,
-- never by a browser form or a public signup request.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  school_id uuid not null references public.schools (id) on delete restrict,
  display_name text not null,
  role text not null check (role in ('teacher', 'admin')),
  created_at timestamptz not null default now(),
  unique (id, school_id)
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id) on delete restrict,
  name text not null,
  created_at timestamptz not null default now(),
  unique (id, school_id),
  unique (id, school_id, teacher_id)
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  class_id uuid not null,
  display_name text not null,
  avatar text,
  created_at timestamptz not null default now(),
  unique (id, school_id),
  foreign key (class_id, school_id)
    references public.classes (id, school_id) on delete cascade
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  activity_type text not null default 'vocabulary',
  description text not null default '',
  prompt text not null default '',
  target_vocabulary text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.class_assignments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  class_id uuid not null,
  activity_id uuid not null references public.activities (id) on delete restrict,
  assigned_by uuid not null references public.profiles (id) on delete restrict,
  due_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (class_id, school_id)
    references public.classes (id, school_id) on delete cascade
);

create table if not exists public.activity_attempts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  student_id uuid not null,
  activity_id uuid references public.activities (id) on delete set null,
  recorded_by uuid not null references public.profiles (id) on delete restrict,
  correct_count integer not null check (correct_count >= 0),
  question_count integer not null check (question_count > 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  completed_at timestamptz not null default now(),
  check (correct_count <= question_count),
  foreign key (student_id, school_id)
    references public.students (id, school_id) on delete cascade
);

create index if not exists classes_school_teacher_idx
  on public.classes (school_id, teacher_id);
create index if not exists students_school_class_idx
  on public.students (school_id, class_id);
create index if not exists attempts_school_student_completed_idx
  on public.activity_attempts (school_id, student_id, completed_at desc);

-- These narrowly scoped helpers read the signed-in user's profile without
-- recursively invoking the profiles table's own RLS policy.
create or replace function private.current_school_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.school_id
  from public.profiles as p
  where p.id = (select auth.uid())
$$;

create or replace function private.current_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles as p
  where p.id = (select auth.uid())
$$;

revoke all on function private.current_school_id() from public, anon;
revoke all on function private.current_role() from public, anon;
grant execute on function private.current_school_id() to authenticated;
grant execute on function private.current_role() to authenticated;

alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.activities enable row level security;
alter table public.class_assignments enable row level security;
alter table public.activity_attempts enable row level security;

revoke all on public.schools, public.profiles, public.classes, public.students,
  public.activities, public.class_assignments, public.activity_attempts
  from anon, authenticated;
grant select on public.schools, public.profiles, public.activities to authenticated;
grant select, insert, update, delete on public.classes, public.students,
  public.class_assignments, public.activity_attempts to authenticated;

drop policy if exists schools_read_own_school on public.schools;
create policy schools_read_own_school on public.schools
  for select to authenticated
  using (id = (select private.current_school_id()));

drop policy if exists profiles_read_self_or_school_admin on public.profiles;
create policy profiles_read_self_or_school_admin on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (
      (select private.current_role()) = 'admin'
      and school_id = (select private.current_school_id())
    )
  );
-- No client insert/update/delete policies exist for profiles. Role and school
-- membership can only be provisioned through trusted administrative setup.

drop policy if exists classes_read_by_teacher_or_school_admin on public.classes;
create policy classes_read_by_teacher_or_school_admin on public.classes
  for select to authenticated
  using (
    school_id = (select private.current_school_id())
    and (
      (select private.current_role()) = 'admin'
      or (
        (select private.current_role()) = 'teacher'
        and teacher_id = (select auth.uid())
      )
    )
  );

drop policy if exists teachers_insert_own_classes on public.classes;
create policy teachers_insert_own_classes on public.classes
  for insert to authenticated
  with check (
    (select private.current_role()) = 'teacher'
    and teacher_id = (select auth.uid())
    and school_id = (select private.current_school_id())
  );

drop policy if exists teachers_update_own_classes on public.classes;
create policy teachers_update_own_classes on public.classes
  for update to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and teacher_id = (select auth.uid())
    and school_id = (select private.current_school_id())
  )
  with check (
    (select private.current_role()) = 'teacher'
    and teacher_id = (select auth.uid())
    and school_id = (select private.current_school_id())
  );

drop policy if exists teachers_delete_own_classes on public.classes;
create policy teachers_delete_own_classes on public.classes
  for delete to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and teacher_id = (select auth.uid())
    and school_id = (select private.current_school_id())
  );

drop policy if exists students_read_by_teacher_or_school_admin on public.students;
create policy students_read_by_teacher_or_school_admin on public.students
  for select to authenticated
  using (
    school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.classes as c
      where c.id = students.class_id
        and c.school_id = students.school_id
        and (
          (select private.current_role()) = 'admin'
          or (
            (select private.current_role()) = 'teacher'
            and c.teacher_id = (select auth.uid())
          )
        )
    )
  );

drop policy if exists teachers_insert_students_in_own_classes on public.students;
create policy teachers_insert_students_in_own_classes on public.students
  for insert to authenticated
  with check (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.classes as c
      where c.id = students.class_id
        and c.school_id = students.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_update_students_in_own_classes on public.students;
create policy teachers_update_students_in_own_classes on public.students
  for update to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and exists (
      select 1 from public.classes as c
      where c.id = students.class_id
        and c.school_id = students.school_id
        and c.teacher_id = (select auth.uid())
    )
  )
  with check (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and exists (
      select 1 from public.classes as c
      where c.id = students.class_id
        and c.school_id = students.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_delete_students_in_own_classes on public.students;
create policy teachers_delete_students_in_own_classes on public.students
  for delete to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and exists (
      select 1 from public.classes as c
      where c.id = students.class_id
        and c.school_id = students.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists activities_read_authenticated on public.activities;
create policy activities_read_authenticated on public.activities
  for select to authenticated using (true);

drop policy if exists assignments_read_by_teacher_or_school_admin on public.class_assignments;
create policy assignments_read_by_teacher_or_school_admin on public.class_assignments
  for select to authenticated
  using (
    school_id = (select private.current_school_id())
    and exists (
      select 1 from public.classes as c
      where c.id = class_assignments.class_id
        and c.school_id = class_assignments.school_id
        and (
          (select private.current_role()) = 'admin'
          or (
            (select private.current_role()) = 'teacher'
            and c.teacher_id = (select auth.uid())
          )
        )
    )
  );

drop policy if exists teachers_insert_assignments_in_own_classes on public.class_assignments;
create policy teachers_insert_assignments_in_own_classes on public.class_assignments
  for insert to authenticated
  with check (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and assigned_by = (select auth.uid())
    and exists (
      select 1 from public.classes as c
      where c.id = class_assignments.class_id
        and c.school_id = class_assignments.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_update_assignments_in_own_classes on public.class_assignments;
create policy teachers_update_assignments_in_own_classes on public.class_assignments
  for update to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and assigned_by = (select auth.uid())
  )
  with check (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and assigned_by = (select auth.uid())
    and exists (
      select 1 from public.classes as c
      where c.id = class_assignments.class_id
        and c.school_id = class_assignments.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_delete_assignments_in_own_classes on public.class_assignments;
create policy teachers_delete_assignments_in_own_classes on public.class_assignments
  for delete to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and school_id = (select private.current_school_id())
    and assigned_by = (select auth.uid())
  );

drop policy if exists attempts_read_by_teacher_or_school_admin on public.activity_attempts;
create policy attempts_read_by_teacher_or_school_admin on public.activity_attempts
  for select to authenticated
  using (
    school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      join public.classes as c
        on c.id = s.class_id and c.school_id = s.school_id
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and (
          (select private.current_role()) = 'admin'
          or (
            (select private.current_role()) = 'teacher'
            and c.teacher_id = (select auth.uid())
          )
        )
    )
  );

drop policy if exists teachers_insert_attempts_for_own_students on public.activity_attempts;
create policy teachers_insert_attempts_for_own_students on public.activity_attempts
  for insert to authenticated
  with check (
    (select private.current_role()) = 'teacher'
    and recorded_by = (select auth.uid())
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      join public.classes as c
        on c.id = s.class_id and c.school_id = s.school_id
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_update_own_attempts on public.activity_attempts;
create policy teachers_update_own_attempts on public.activity_attempts
  for update to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and recorded_by = (select auth.uid())
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      join public.classes as c
        on c.id = s.class_id and c.school_id = s.school_id
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and c.teacher_id = (select auth.uid())
    )
  )
  with check (
    (select private.current_role()) = 'teacher'
    and recorded_by = (select auth.uid())
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      join public.classes as c
        on c.id = s.class_id and c.school_id = s.school_id
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

drop policy if exists teachers_delete_own_attempts on public.activity_attempts;
create policy teachers_delete_own_attempts on public.activity_attempts
  for delete to authenticated
  using (
    (select private.current_role()) = 'teacher'
    and recorded_by = (select auth.uid())
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      join public.classes as c
        on c.id = s.class_id and c.school_id = s.school_id
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and c.teacher_id = (select auth.uid())
    )
  );

-- The demo-school insert is safe to run more than once.
insert into public.schools (name, slug)
values ('Demo School', 'demo-school')
on conflict (slug) do nothing;

-- Every Auth signup gets a teacher profile for the demo school. The role is
-- fixed here in the database; signup metadata and browser input are ignored.
create or replace function private.create_teacher_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  demo_school_id uuid;
begin
  select id into demo_school_id
  from public.schools
  where slug = 'demo-school';

  if demo_school_id is null then
    raise exception 'Demo School must exist before creating an account';
  end if;

  insert into public.profiles (id, school_id, display_name, role)
  values (
    new.id,
    demo_school_id,
    coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'Teacher'),
    'teacher'
  );
  return new;
end;
$$;

revoke all on function private.create_teacher_profile_for_new_user() from public, anon, authenticated;
grant execute on function private.create_teacher_profile_for_new_user() to supabase_auth_admin;
grant usage on schema private to supabase_auth_admin;

drop trigger if exists on_auth_user_created_teacher_profile on auth.users;
create trigger on_auth_user_created_teacher_profile
  after insert on auth.users
  for each row execute function private.create_teacher_profile_for_new_user();

-- Account setup:
-- 1. Teacher accounts may be created from the app's sign-up form. The trigger
--    above assigns every new Auth user to Demo School with the teacher role.
-- 2. Create school-admin accounts in Dashboard > Authentication > Users only.
--    Then assign their profile with the trusted SQL example below. Never add
--    an admin role field to the frontend.
-- 3. Create a teacher class in the app. Use fictional student names only.
--
-- insert into public.profiles (id, school_id, display_name, role)
-- select u.id, s.id, 'Demo Teacher', 'teacher'
-- from auth.users as u cross join public.schools as s
-- where u.email = 'teacher@example.com' and s.slug = 'demo-school'
-- on conflict (id) do nothing;
--
-- insert into public.profiles (id, school_id, display_name, role)
-- select u.id, s.id, 'Demo School Admin', 'admin'
-- from auth.users as u cross join public.schools as s
-- where u.email = 'admin@example.com' and s.slug = 'demo-school'
-- on conflict (id) do nothing;
