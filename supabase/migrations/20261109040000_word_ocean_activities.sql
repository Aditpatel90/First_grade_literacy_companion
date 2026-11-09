-- Register Word Ocean rounds in the existing activities catalog.
-- Completed rounds are saved to the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41801'::uuid
      and title <> 'Word Ocean: Level 1 - Sight Word Splash'
  ) then
    raise exception 'The Word Ocean Level 1 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41802'::uuid
      and title <> 'Word Ocean: Level 2 - Meaning Reef'
  ) then
    raise exception 'The Word Ocean Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41803'::uuid
      and title <> 'Word Ocean: Level 3 - Context Clues Cove'
  ) then
    raise exception 'The Word Ocean Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41804'::uuid
      and title <> 'Word Ocean: Ocean Challenge'
  ) then
    raise exception 'The Word Ocean Challenge activity ID is already in use';
  end if;
end;
$$;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41801'::uuid,
    'Word Ocean: Level 1 - Sight Word Splash',
    'vocabulary',
    'A five-question first-grade sight-word round with simple sentence completion.',
    'Choose the sight word that makes each sentence sound right.',
    array['like', 'in', 'under', 'has', 'the']
  ),
  (
    '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41802'::uuid,
    'Word Ocean: Level 2 - Meaning Reef',
    'vocabulary',
    'A five-question vocabulary round using short situations to infer feelings and descriptions.',
    'Read each situation and choose the word that best describes it.',
    array['happy', 'scared', 'heavy', 'slippery', 'kind']
  ),
  (
    '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41803'::uuid,
    'Word Ocean: Level 3 - Context Clues Cove',
    'vocabulary',
    'A five-question round that uses short first-grade sentences to infer word meanings.',
    'Use clues in each sentence to choose what a word means.',
    array['tiny', 'fragile', 'chilly', 'dashed', 'exhausted']
  ),
  (
    '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41804'::uuid,
    'Word Ocean: Ocean Challenge',
    'vocabulary',
    'A five-question mixed round covering sight words, vocabulary, and context clues.',
    'Use your word skills to complete sentences and solve context clues.',
    array['are', 'kind', 'steaming', 'in', 'enormous']
  )
on conflict (id) do nothing;

commit;
