-- How many mistakes a child has made in a level, over all the times they played it.
-- Empty for levels finished before this was counted.
alter table public.progress add column mistakes int check (mistakes between 0 and 100000);

-- Same rule as src/backend/progress.ts: best stars, newest rating, highest count of mistakes
-- (each device sends its running total, so sending twice does not count twice).
create or replace function public.save_progress(rows jsonb) returns void
language sql security invoker set search_path = '' as $$
  insert into public.progress as p (student_id, practical, part, stars, feeling, mistakes, updated_at)
  select (select auth.uid()), r.practical, r.part, r.stars, r.feeling, r.mistakes, least(r."updatedAt", now())
  from jsonb_to_recordset(rows) as r (practical text, part text, stars int, feeling int, mistakes int, "updatedAt" timestamptz)
  on conflict (student_id, practical, part) do update set
    stars = greatest(p.stars, excluded.stars),
    feeling = case
      when excluded.feeling = 0 then p.feeling
      when p.feeling = 0 or excluded.updated_at >= p.updated_at then excluded.feeling
      else p.feeling end,
    mistakes = greatest(p.mistakes, excluded.mistakes),
    updated_at = greatest(p.updated_at, excluded.updated_at)
$$;
