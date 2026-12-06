-- Register Final Challenge rounds in the existing activities catalog.
-- Completed rounds continue to use the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = '9c8e0001-2026-4a00-9000-000000000001'::uuid
      and title <> 'Final Challenge: Level 1 - Sound & Spelling Sprint'
  ) then
    raise exception 'The Final Challenge Level 1 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '9c8e0002-2026-4a00-9000-000000000002'::uuid
      and title <> 'Final Challenge: Level 2 - Meaning Mission'
  ) then
    raise exception 'The Final Challenge Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '9c8e0003-2026-4a00-9000-000000000003'::uuid
      and title <> 'Final Challenge: Level 3 - Story-Clue Expedition'
  ) then
    raise exception 'The Final Challenge Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '9c8e0004-2026-4a00-9000-000000000004'::uuid
      and title <> 'Final Challenge: Level 4 - Grand Reader Quest'
  ) then
    raise exception 'The Final Challenge Level 4 activity ID is already in use';
  end if;
end;
$$;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    '9c8e0001-2026-4a00-9000-000000000001'::uuid,
    'Final Challenge: Level 1 - Sound & Spelling Sprint',
    'mixed_literacy',
    'Five mixed questions about phonics patterns and spelling.',
    'Use sound and spelling clues to choose each answer.',
    array['thunder', 'bright', 'crab', 'bloom', 'lunch']
  ),
  (
    '9c8e0002-2026-4a00-9000-000000000002'::uuid,
    'Final Challenge: Level 2 - Meaning Mission',
    'mixed_literacy',
    'Five mixed questions about word meaning, sentence completion, and character clues.',
    'Use vocabulary and sentence clues to choose each answer.',
    array['paused', 'slippery', 'shelf', 'nudged', 'relieved']
  ),
  (
    '9c8e0003-2026-4a00-9000-000000000003'::uuid,
    'Final Challenge: Level 3 - Story-Clue Expedition',
    'mixed_literacy',
    'Five short passages about cause, sequence, supporting clues, setting, and feelings.',
    'Connect story details to answer each question.',
    array['storm', 'buttons', 'clover', 'flashlight', 'airplane']
  ),
  (
    '9c8e0004-2026-4a00-9000-000000000004'::uuid,
    'Final Challenge: Level 4 - Grand Reader Quest',
    'mixed_literacy',
    'Five final questions mixing sentence building, spelling, comprehension, vocabulary, and conventions.',
    'Bring every Reading Quest skill together to complete the final round.',
    array['boots', 'paint', 'kite', 'crept', 'shell']
  )
on conflict (id) do nothing;

commit;
