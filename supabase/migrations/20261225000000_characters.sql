-- The figure that a child has dressed, so that it is there on every device they log in on.
-- It holds only what is needed to draw it. A table of its own, because no one but the child may read it: not the teacher either.
-- Only adds a table and a function, so older versions of the app go on working.
create table public.characters (
  student_id uuid primary key references public.students (id) on delete cascade,
  look jsonb not null check (jsonb_typeof(look) = 'object' and coalesce(look ->> 'body', '') in ('girl', 'boy') and octet_length(look::text) <= 600),
  changed_at timestamptz not null
);

alter table public.characters enable row level security;

create policy "student reads own character" on public.characters for select to authenticated
  using (student_id = (select auth.uid()));
create policy "student adds own character" on public.characters for insert to authenticated
  with check (student_id = (select auth.uid()));
create policy "student changes own character" on public.characters for update to authenticated
  using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));

revoke all on public.characters from anon, authenticated;
grant select, insert, update on public.characters to authenticated;
grant all on public.characters to service_role;

-- The newest change is kept, and the answer is what is kept. Same rule as `newest` in src/character.ts.
-- The child is named, so that a change can never land in the account of the next child who logs in on the device.
create function public.save_character(p_child uuid, p_look jsonb, p_changed_at timestamptz) returns setof public.characters
language sql security invoker set search_path = '' as $$
  insert into public.characters as c (student_id, look, changed_at)
  values (p_child, p_look, least(p_changed_at, now()))
  on conflict (student_id) do update set look = excluded.look, changed_at = excluded.changed_at
    where excluded.changed_at > c.changed_at;
  select * from public.characters where student_id = p_child;
$$;
revoke execute on function public.save_character(uuid, jsonb, timestamptz) from public, anon;
grant execute on function public.save_character(uuid, jsonb, timestamptz) to authenticated;
