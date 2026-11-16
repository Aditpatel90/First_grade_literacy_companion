-- Give the Demo School classes literacy-themed names without changing IDs,
-- teachers, students, assignments, or attempts.

begin;

update public.classes as classroom
set name = case lower(btrim(classroom.name))
  when 'class 1' then 'Reading Rockets'
  when 'class 2' then 'Literacy Explorers'
end
from public.schools as school
where classroom.school_id = school.id
  and school.slug = 'demo-school'
  and lower(btrim(classroom.name)) in ('class 1', 'class 2');

-- Remove only an empty Room 1 placeholder. Keep it whenever it has students
-- or assignments so no useful classroom data can be lost.
delete from public.classes as classroom
using public.schools as school
where classroom.school_id = school.id
  and school.slug = 'demo-school'
  and lower(btrim(classroom.name)) = 'room 1'
  and not exists (
    select 1
    from public.students as student
    where student.class_id = classroom.id
      and student.school_id = classroom.school_id
  )
  and not exists (
    select 1
    from public.class_assignments as class_assignment
    where class_assignment.class_id = classroom.id
      and class_assignment.school_id = classroom.school_id
  );

commit;
