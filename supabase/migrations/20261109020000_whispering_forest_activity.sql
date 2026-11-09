-- Register the first Reading Quest activity in the existing activities table.
-- The matching attempts are written to the existing activity_attempts table.

begin;

do $$
begin
  if exists (
    select 1
    from public.activities
    where id = 'a2073b55-2a0c-4d45-a385-b3af21ca3015'::uuid
      and title <> 'Whispering Forest: Sound Scout Trail'
  ) then
    raise exception 'The Whispering Forest activity ID is already in use';
  end if;
end;
$$;

insert into public.activities (
  id,
  title,
  activity_type,
  description,
  prompt,
  target_vocabulary
)
values (
  'a2073b55-2a0c-4d45-a385-b3af21ca3015'::uuid,
  'Whispering Forest: Sound Scout Trail',
  'phonics',
  'A five-question first-grade phonics round covering beginning sounds, rhyming, ending sounds, and letter completion.',
  'Listen to each word and choose the answer that matches its sound.',
  array['ball', 'cat', 'log', 'map']
)
on conflict (id) do nothing;

commit;
