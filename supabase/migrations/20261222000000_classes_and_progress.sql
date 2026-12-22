-- Teachers own classes. Children belong to one class and can see only themselves.
-- We store a display name and register number for a child, and nothing else about them.

create function public.new_class_code() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 6)
$$;

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  code text not null unique default public.new_class_code(),
  created_at timestamptz not null default now()
);
create index on public.classes (teacher_id);

create table public.students (
  id uuid primary key references auth.users (id) on delete cascade,
  class_id uuid not null references public.classes (id) on delete cascade,
  number int not null check (number between 1 and 999),
  name text not null check (char_length(name) between 1 and 60),
  unique (class_id, number)
);

create table public.progress (
  student_id uuid not null references public.students (id) on delete cascade,
  practical text not null check (char_length(practical) between 1 and 60),
  part text not null check (char_length(part) between 1 and 20),
  stars int not null check (stars between 0 and 3),
  feeling int not null default 0 check (feeling between 0 and 5),
  updated_at timestamptz not null default now(),
  primary key (student_id, practical, part)
);

-- These two run as the owner so that the policies below do not call each other in a loop.
create function public.is_student() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students where id = (select auth.uid()))
$$;
create function public.my_class_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select class_id from public.students where id = (select auth.uid())
$$;

alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.progress enable row level security;

create policy "teacher reads own classes" on public.classes for select to authenticated
  using (teacher_id = (select auth.uid()));
create policy "student reads own class" on public.classes for select to authenticated
  using (id = (select public.my_class_id()));
create policy "teacher creates classes" on public.classes for insert to authenticated
  with check (teacher_id = (select auth.uid()) and not (select public.is_student()));

create policy "student reads self" on public.students for select to authenticated
  using (id = (select auth.uid()));
create policy "teacher reads own students" on public.students for select to authenticated
  using (class_id in (select id from public.classes where teacher_id = (select auth.uid())));

create policy "student reads own progress" on public.progress for select to authenticated
  using (student_id = (select auth.uid()));
create policy "teacher reads class progress" on public.progress for select to authenticated
  using (student_id in (
    select s.id from public.students s join public.classes c on c.id = s.class_id
    where c.teacher_id = (select auth.uid())));
create policy "student adds own progress" on public.progress for insert to authenticated
  with check (student_id = (select auth.uid()));
create policy "student updates own progress" on public.progress for update to authenticated
  using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));

-- Only the manage-students function (service role) writes to students.
revoke all on public.classes, public.students, public.progress from anon, authenticated;
grant select, insert on public.classes to authenticated;
grant select on public.students to authenticated;
grant select, insert, update on public.progress to authenticated;
grant all on public.classes, public.students, public.progress to service_role;

-- Same rule as src/backend/progress.ts: best stars, newest rating.
create function public.save_progress(rows jsonb) returns void
language sql security invoker set search_path = '' as $$
  insert into public.progress as p (student_id, practical, part, stars, feeling, updated_at)
  select (select auth.uid()), r.practical, r.part, r.stars, r.feeling, least(r."updatedAt", now())
  from jsonb_to_recordset(rows) as r (practical text, part text, stars int, feeling int, "updatedAt" timestamptz)
  on conflict (student_id, practical, part) do update set
    stars = greatest(p.stars, excluded.stars),
    feeling = case
      when excluded.feeling = 0 then p.feeling
      when p.feeling = 0 or excluded.updated_at >= p.updated_at then excluded.feeling
      else p.feeling end,
    updated_at = greatest(p.updated_at, excluded.updated_at)
$$;

revoke execute on function public.save_progress(jsonb), public.is_student(), public.my_class_id() from public, anon;
grant execute on function public.save_progress(jsonb), public.is_student(), public.my_class_id() to authenticated;
