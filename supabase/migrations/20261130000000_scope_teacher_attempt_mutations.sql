-- Restrict teacher attempt edits/deletes to students currently in their classes.
-- Keep the existing role, recorder, and school checks; no admin/student
-- mutation policies are added.

begin;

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

commit;
