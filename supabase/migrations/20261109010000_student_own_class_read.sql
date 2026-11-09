-- Let a signed-in student read the name of their own class for the student home screen.
-- This adds no write access and does not expose classmates.

begin;

-- Use a SECURITY DEFINER lookup so the class policy does not recurse through
-- the students policy, which also refers to classes for teacher access.
create or replace function private.current_student_class_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.class_id
  from public.students as s
  where s.auth_user_id = (select auth.uid())
  limit 1
$$;

revoke all on function private.current_student_class_id() from public, anon;
grant execute on function private.current_student_class_id() to authenticated;

drop policy if exists students_read_own_class on public.classes;
create policy students_read_own_class on public.classes
  for select to authenticated
  using (
    (select private.current_role()) = 'student'
    and school_id = (select private.current_school_id())
    and id = (select private.current_student_class_id())
  );

commit;
