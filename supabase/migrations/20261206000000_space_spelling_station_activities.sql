-- Register Space Spelling Station in the existing activities catalog.
-- Student rounds are saved to the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = '6f8e0001-2026-4a00-9000-000000000001'::uuid
      and title <> 'Space Spelling Station: Level 1 - CVC Control Room'
  ) then
    raise exception 'The Space Spelling Station Level 1 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '6f8e0002-2026-4a00-9000-000000000002'::uuid
      and title <> 'Space Spelling Station: Level 2 - Blend & Digraph Dock'
  ) then
    raise exception 'The Space Spelling Station Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '6f8e0003-2026-4a00-9000-000000000003'::uuid
      and title <> 'Space Spelling Station: Level 3 - Long-Vowel Launchpad'
  ) then
    raise exception 'The Space Spelling Station Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '6f8e0004-2026-4a00-9000-000000000004'::uuid
      and title <> 'Space Spelling Station: Level 4 - Spelling Mission'
  ) then
    raise exception 'The Space Spelling Station Level 4 activity ID is already in use';
  end if;
end;
$$;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    '6f8e0001-2026-4a00-9000-000000000001'::uuid,
    'Space Spelling Station: Level 1 - CVC Control Room',
    'spelling',
    'A five-question short-vowel spelling round using CVC words in simple sentences.',
    'Choose the short-vowel spelling that completes each sentence.',
    array['tub', 'dog', 'hen', 'cat', 'pig']
  ),
  (
    '6f8e0002-2026-4a00-9000-000000000002'::uuid,
    'Space Spelling Station: Level 2 - Blend & Digraph Dock',
    'spelling',
    'A five-question spelling round covering consonant blends and the sh, ch, and th digraphs.',
    'Choose the spelling with the correct blends and digraphs.',
    array['ship', 'bloom', 'crab', 'three', 'stretch']
  ),
  (
    '6f8e0003-2026-4a00-9000-000000000003'::uuid,
    'Space Spelling Station: Level 3 - Long-Vowel Launchpad',
    'spelling',
    'A five-question spelling round covering silent e and the ai, ee, ea, and oa vowel teams.',
    'Choose the long-vowel spelling that completes each sentence.',
    array['bike', 'snail', 'meet', 'leaf', 'boat']
  ),
  (
    '6f8e0004-2026-4a00-9000-000000000004'::uuid,
    'Space Spelling Station: Level 4 - Spelling Mission',
    'spelling',
    'A five-question mixed spelling challenge using common sound patterns and sentence clues.',
    'Choose the correctly spelled word that fits each sentence.',
    array['hear', 'write', 'whale', 'boat', 'bread']
  )
on conflict (id) do nothing;

commit;
