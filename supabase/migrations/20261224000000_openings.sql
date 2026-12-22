-- Countries of the map that a teacher has opened early, for one child or, without a child, for the whole class.
-- Country 1 is always open. Only adds a table, so older versions of the app go on working.
create table public.openings (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid references public.students (id) on delete cascade,
  country int not null check (country between 2 and 9),
  created_at timestamptz not null default now(),
  unique nulls not distinct (class_id, student_id, country)
);
create index on public.openings (student_id);

alter table public.openings enable row level security;

create policy "teacher reads openings" on public.openings for select to authenticated
  using (class_id in (select id from public.classes where teacher_id = (select auth.uid())));
create policy "student reads own openings" on public.openings for select to authenticated
  using (class_id = (select public.my_class_id()) and (student_id is null or student_id = (select auth.uid())));
create policy "teacher opens countries" on public.openings for insert to authenticated
  with check (
    class_id in (select id from public.classes where teacher_id = (select auth.uid()))
    and (student_id is null or exists (select 1 from public.students s where s.id = student_id and s.class_id = openings.class_id)));
create policy "teacher closes countries" on public.openings for delete to authenticated
  using (class_id in (select id from public.classes where teacher_id = (select auth.uid())));

revoke all on public.openings from anon, authenticated;
grant select, insert, delete on public.openings to authenticated;
grant all on public.openings to service_role;
