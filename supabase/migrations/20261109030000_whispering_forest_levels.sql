-- Register the four Whispering Forest rounds in the existing activity catalog.
-- Completed rounds continue to use the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1 from public.activities
    where id = 'b3c93096-48a1-44f5-835a-afe98af23f12'::uuid
      and title <> 'Whispering Forest: Level 2 - Rhyming Words'
  ) then
    raise exception 'The Whispering Forest Level 2 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = 'ce47e582-b114-442d-81db-872e3b20a66f'::uuid
      and title <> 'Whispering Forest: Level 3 - Ending Sounds'
  ) then
    raise exception 'The Whispering Forest Level 3 activity ID is already in use';
  end if;
  if exists (
    select 1 from public.activities
    where id = 'd0521028-3098-4f9f-bdf3-09b81eac03a7'::uuid
      and title <> 'Whispering Forest: Forest Challenge'
  ) then
    raise exception 'The Whispering Forest Challenge activity ID is already in use';
  end if;
end;
$$;

update public.activities
set title = 'Whispering Forest: Level 1 - Beginning Sounds',
    activity_type = 'phonics',
    description = 'A five-question first-grade phonics round about identifying beginning sounds.',
    prompt = 'Listen to each word and choose its beginning sound.',
    target_vocabulary = array['ball', 'sun', 'cat', 'fish', 'dog']
where id = 'a2073b55-2a0c-4d45-a385-b3af21ca3015'::uuid;

insert into public.activities (id, title, activity_type, description, prompt, target_vocabulary)
values
  (
    'b3c93096-48a1-44f5-835a-afe98af23f12'::uuid,
    'Whispering Forest: Level 2 - Rhyming Words',
    'phonics',
    'A five-question first-grade phonics round about identifying rhyming words.',
    'Listen to each word and choose a word that rhymes.',
    array['log', 'cake', 'hen', 'bug', 'boat']
  ),
  (
    'ce47e582-b114-442d-81db-872e3b20a66f'::uuid,
    'Whispering Forest: Level 3 - Ending Sounds',
    'phonics',
    'A five-question first-grade phonics round about identifying ending sounds.',
    'Listen to each word and choose its ending sound.',
    array['map', 'sun', 'bed', 'cup', 'fish']
  ),
  (
    'd0521028-3098-4f9f-bdf3-09b81eac03a7'::uuid,
    'Whispering Forest: Forest Challenge',
    'phonics',
    'A five-question mixed phonics challenge covering beginning sounds, rhyming, and ending sounds.',
    'Use your phonics skills to answer each question.',
    array['ball', 'cake', 'fish', 'cat', 'fan']
  )
on conflict (id) do nothing;

commit;
