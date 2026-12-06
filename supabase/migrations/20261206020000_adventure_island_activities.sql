-- Register Adventure Island rounds in the existing activities catalog.
-- Completed rounds continue to use the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = '8b8e0001-2026-4a00-9000-000000000001'::uuid
      and title <> 'Adventure Island: Level 1 - Word-Order Beach'
  ) then
    raise exception 'The Adventure Island Level 1 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '8b8e0002-2026-4a00-9000-000000000002'::uuid
      and title <> 'Adventure Island: Level 2 - Capital & Punctuation Camp'
  ) then
    raise exception 'The Adventure Island Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '8b8e0003-2026-4a00-9000-000000000003'::uuid
      and title <> 'Adventure Island: Level 3 - Describe-It Jungle'
  ) then
    raise exception 'The Adventure Island Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '8b8e0004-2026-4a00-9000-000000000004'::uuid
      and title <> 'Adventure Island: Level 4 - Sentence-Builder Summit'
  ) then
    raise exception 'The Adventure Island Level 4 activity ID is already in use';
  end if;
end;

$$;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    '8b8e0001-2026-4a00-9000-000000000001'::uuid,
    'Adventure Island: Level 1 - Word-Order Beach',
    'sentence_building',
    'Five questions about arranging words into clear, correctly ordered sentences.',
    'Choose the sentence with the words in the right order.',
    array['dog', 'Maya', 'ducks', 'tower', 'kite']
  ),
  (
    '8b8e0002-2026-4a00-9000-000000000002'::uuid,
    'Adventure Island: Level 2 - Capital & Punctuation Camp',
    'sentence_building',
    'Five questions about capital letters, names, end marks, and commas.',
    'Choose the sentence with correct capitals and punctuation.',
    array['Friday', 'question mark', 'Aunt Rosa', 'quotation', 'commas']
  ),
  (
    '8b8e0003-2026-4a00-9000-000000000003'::uuid,
    'Adventure Island: Level 3 - Describe-It Jungle',
    'sentence_building',
    'Five questions about choosing details that make sentences clearer and more descriptive.',
    'Choose a useful detail that helps the reader picture the sentence.',
    array['bird', 'puppy', 'rain', 'key', 'bridge']
  ),
  (
    '8b8e0004-2026-4a00-9000-000000000004'::uuid,
    'Adventure Island: Level 4 - Sentence-Builder Summit',
    'sentence_building',
    'Five questions about joining related ideas with and, but, and because.',
    'Choose the joining word that best shows how two ideas fit together.',
    array['because', 'but', 'and']
  )
on conflict (id) do nothing;

commit;
