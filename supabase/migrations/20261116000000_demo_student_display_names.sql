-- Replace generic names on the Demo School student records with fictional names.
-- Only display names change. Student IDs, usernames, Auth links, and attempts
-- remain untouched.

begin;

update public.students as student
set display_name = case
  when lower(btrim(student.display_name)) = 'player 1' then 'Maya'
  when lower(btrim(student.display_name)) = 'robot 1' then 'Ava'
  when lower(btrim(student.display_name)) = 'robot 2' then 'Liam'
end
from public.schools as school
where student.school_id = school.id
  and school.slug = 'demo-school'
  and lower(btrim(student.display_name)) in ('player 1', 'robot 1', 'robot 2');

commit;
