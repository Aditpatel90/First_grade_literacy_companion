-- Add student identity support without creating student Auth users.
-- Apply after supabase/setup.sql has been installed.
-- Public Auth signups continue to receive a fixed teacher profile.

begin;

-- Permit all three application roles. Existing teacher/admin rows remain valid.
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('student', 'teacher', 'admin'));

-- Existing demo students stay unlinked until a later account-provisioning step.
alter table public.students
  add column if not exists auth_user_id uuid;

alter table public.students
  add column if not exists username text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'students_auth_user_id_fkey'
      and conrelid = 'public.students'::regclass
  ) then
    alter table public.students
      add constraint students_auth_user_id_fkey
      foreign key (auth_user_id)
      references auth.users (id)
      on delete set null;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'students_username_nonblank_check'
      and conrelid = 'public.students'::regclass
  ) then
    alter table public.students
      add constraint students_username_nonblank_check
      check (username is null or length(btrim(username)) > 0);
  end if;
end;
$$;

create unique index if not exists students_auth_user_id_unique
  on public.students (auth_user_id)
  where auth_user_id is not null;

-- Usernames are optional for existing records. When provided, uniqueness is
-- case-insensitive and ignores accidental leading/trailing spaces.
create unique index if not exists students_username_ci_unique
  on public.students (lower(btrim(username)))
  where username is not null;

comment on column public.students.auth_user_id is
  'Optional link to the Supabase Auth identity for this student; provisioned by trusted server code only.';
comment on column public.students.username is
  'Optional student login name; nullable for existing demo records.';

-- Keep the student/Auth link under trusted server control. Teachers can still
-- create students and edit their ordinary classroom fields, including username.
revoke insert, update on public.students from authenticated;
grant insert (school_id, class_id, display_name, avatar, username)
  on public.students to authenticated;
grant update (display_name, class_id, avatar, username)
  on public.students to authenticated;

-- Students may read only the student row linked to their authenticated user.
drop policy if exists students_read_own_record on public.students;
create policy students_read_own_record on public.students
  for select to authenticated
  using (
    (select private.current_role()) = 'student'
    and auth_user_id = (select auth.uid())
    and school_id = (select private.current_school_id())
  );

-- Retain teacher/admin attempt visibility and add a self-only student read path.
drop policy if exists students_read_own_activity_attempts on public.activity_attempts;
create policy students_read_own_activity_attempts on public.activity_attempts
  for select to authenticated
  using (
    (select private.current_role()) = 'student'
    and school_id = (select private.current_school_id())
    and exists (
      select 1
      from public.students as s
      where s.id = activity_attempts.student_id
        and s.school_id = activity_attempts.school_id
        and s.auth_user_id = (select auth.uid())
    )
  );

-- Profiles remain read-only to browser users. In particular, a student cannot
-- change their own role or school, and cannot promote themselves to admin.
revoke insert, update, delete on public.profiles from anon, authenticated;

-- Make the public-signup role assignment explicit and independent of user
-- metadata. This trigger always creates a teacher; it never creates students
-- or admins. Future trusted account provisioning must use a separate server flow.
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

revoke all on function private.create_teacher_profile_for_new_user()
  from public, anon, authenticated;
grant execute on function private.create_teacher_profile_for_new_user()
  to supabase_auth_admin;
grant usage on schema private to supabase_auth_admin;

drop trigger if exists on_auth_user_created_teacher_profile on auth.users;
create trigger on_auth_user_created_teacher_profile
  after insert on auth.users
  for each row execute function private.create_teacher_profile_for_new_user();

commit;
