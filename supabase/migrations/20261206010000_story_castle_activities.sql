-- Register Story Castle rounds in the existing activities catalog.
-- Completed rounds continue to use the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = '7a8e0001-2026-4a00-9000-000000000001'::uuid
      and title <> 'Story Castle: Level 1 - Character & Setting Hall'
  ) then
    raise exception 'The Story Castle Level 1 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '7a8e0002-2026-4a00-9000-000000000002'::uuid
      and title <> 'Story Castle: Level 2 - Story Steps Tower'
  ) then
    raise exception 'The Story Castle Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '7a8e0003-2026-4a00-9000-000000000003'::uuid
      and title <> 'Story Castle: Level 3 - Cause & Clue Courtyard'
  ) then
    raise exception 'The Story Castle Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '7a8e0004-2026-4a00-9000-000000000004'::uuid
      and title <> 'Story Castle: Level 4 - Main-Idea Throne Room'
  ) then
    raise exception 'The Story Castle Level 4 activity ID is already in use';
  end if;
end;
$$;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    '7a8e0001-2026-4a00-9000-000000000001'::uuid,
    'Story Castle: Level 1 - Character & Setting Hall',
    'reading_comprehension',
    'Five short passages about identifying characters, settings, and feelings from clues.',
    'Read each passage and answer a question about who or where.',
    array['Mila', 'library', 'snowy hill', 'calmer', 'beach']
  ),
  (
    '7a8e0002-2026-4a00-9000-000000000002'::uuid,
    'Story Castle: Level 2 - Story Steps Tower',
    'reading_comprehension',
    'Five short passages that ask students to follow the order of story events.',
    'Read each passage and decide what happened first, next, or last.',
    array['rinsed', 'watered', 'set out', 'folder', 'muffins']
  ),
  (
    '7a8e0003-2026-4a00-9000-000000000003'::uuid,
    'Story Castle: Level 3 - Cause & Clue Courtyard',
    'reading_comprehension',
    'Five short passages that use actions and details to infer causes and clues.',
    'Read each passage and use its clues to explain why something happened.',
    array['rain', 'shivered', 'kite', 'arrow', 'bridge']
  ),
  (
    '7a8e0004-2026-4a00-9000-000000000004'::uuid,
    'Story Castle: Level 4 - Main-Idea Throne Room',
    'reading_comprehension',
    'Five short passages about finding a main idea and a detail that supports it.',
    'Read each passage and choose its big idea or a supporting detail.',
    array['garden', 'practice', 'lost shelf', 'sea turtles', 'reading corner']
  )
on conflict (id) do nothing;

commit;
