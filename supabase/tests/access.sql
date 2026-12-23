-- Checks who can see and change what. Any failed check stops the run.
\set ON_ERROR_STOP on
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
\i supabase/migrations/20261222000000_classes_and_progress.sql
\i supabase/migrations/20261223000000_mistakes.sql
\i supabase/migrations/20261224000000_openings.sql
\i supabase/migrations/20261225000000_characters.sql

insert into auth.users select ('00000000-0000-0000-0000-00000000000' || n)::uuid from generate_series(1, 4) n;
create function pg_temp.be(n int) returns void language sql as
  $$ select set_config('test.uid', '00000000-0000-0000-0000-00000000000' || n, false) $$;
create function pg_temp.want(what text, ok boolean) returns void language plpgsql as
  $$ begin if ok is not true then raise exception 'FAILED: %', what; end if; raise notice 'ok: %', what; end $$;
create function pg_temp.refused(what text, statement text) returns void language plpgsql as $$
begin
  begin execute statement; exception when insufficient_privilege then raise notice 'ok: %', what; return; end;
  raise exception 'FAILED (was allowed): %', what;
end $$;

-- 1 and 2 are teachers, 3 and 4 are children in teacher 1's class.
set role authenticated;
select pg_temp.be(1); insert into classes (name) values ('6 A');
select pg_temp.be(2); insert into classes (name) values ('6 B');
reset role;
insert into students select ('00000000-0000-0000-0000-00000000000' || n)::uuid, (select id from classes where name = '6 A'), n - 2, 'child ' || n
  from generate_series(3, 4) n;

create temp table room as select id as class_id from classes where name = '6 A';
grant select on pg_temp.room to authenticated;

set role authenticated;
select pg_temp.be(3);
select save_progress('[{"practical":"p","part":"A","stars":3,"feeling":2,"updatedAt":"2026-01-01T00:00:00Z"}]');
select save_progress('[{"practical":"p","part":"A","stars":1,"feeling":5,"updatedAt":"2026-01-02T00:00:00Z"}]');
select pg_temp.want('best stars and newest rating are kept', (select stars = 3 and feeling = 5 from progress));
select pg_temp.want('mistakes stay empty until they are counted', (select mistakes is null from progress));
select save_progress('[{"practical":"p","part":"A","stars":1,"feeling":0,"mistakes":4,"updatedAt":"2026-01-03T00:00:00Z"}]');
select save_progress('[{"practical":"p","part":"A","stars":1,"feeling":0,"mistakes":2,"updatedAt":"2026-01-02T00:00:00Z"}]');
select pg_temp.want('the highest count of mistakes is kept', (select mistakes = 4 and stars = 3 and feeling = 5 from progress));
select pg_temp.want('child sees only own row and class', (select count(*) = 1 from students) and (select count(*) = 1 from classes));
select pg_temp.refused('child cannot create a class', $$insert into classes (name) values ('x')$$);
select pg_temp.refused('child cannot write for another child',
  $$insert into progress values ('00000000-0000-0000-0000-000000000004', 'p', 'A', 3, 5)$$);
select pg_temp.refused('child cannot rename', $$update students set name = 'x'$$);

select pg_temp.be(4);
select pg_temp.want('child cannot see another child''s progress', (select count(*) = 0 from progress));
select pg_temp.be(1);
select pg_temp.want('teacher sees own class', (select count(*) = 2 from students) and (select count(*) = 1 from progress));
select pg_temp.be(2);
select pg_temp.want('teacher cannot see another class',
  (select count(*) = 0 from students) and (select count(*) = 0 from progress) and (select count(*) = 1 from classes));
select pg_temp.refused('teacher cannot open a country for another class', $$insert into openings (class_id, country) values ((select class_id from pg_temp.room), 2)$$);
select pg_temp.be(1);
insert into openings (class_id, country) select class_id, 2 from pg_temp.room;
insert into openings (class_id, student_id, country) select class_id, '00000000-0000-0000-0000-000000000004', 3 from pg_temp.room;
insert into openings (class_id, country) select class_id, 2 from pg_temp.room on conflict do nothing;
select pg_temp.want('opening twice counts once', (select count(*) = 2 from openings));
select pg_temp.refused('teacher cannot open for a child of another class', $$insert into openings (class_id, student_id, country) select id, '00000000-0000-0000-0000-000000000009', 2 from classes$$);
select pg_temp.be(2);
select pg_temp.want('teacher cannot see openings of another class', (select count(*) = 0 from openings));
delete from openings;
select pg_temp.be(3);
select pg_temp.want('child sees what is open for the class only', (select array_agg(country) = '{2}' from openings));
select pg_temp.refused('child cannot open a country', $$insert into openings (class_id, country) select class_id, 3 from pg_temp.room$$);
select pg_temp.be(4);
select pg_temp.want('child sees own openings too', (select count(*) = 2 from openings));
delete from openings;
select pg_temp.want('child and other teachers cannot close one', (select count(*) = 2 from openings));
select pg_temp.be(1); delete from openings where student_id is null;
select pg_temp.want('teacher closes one', (select count(*) = 1 from openings));
select pg_temp.be(2);

select pg_temp.be(3);
select pg_temp.want('a figure is kept', (select look ->> 'hat' = 'cap' from save_character('00000000-0000-0000-0000-000000000003', '{"body":"girl","hat":"cap"}', '2026-01-02T00:00:00Z')));
select pg_temp.want('an older figure gives way, and the answer is the newer one', (select look ->> 'hat' = 'cap' from save_character('00000000-0000-0000-0000-000000000003', '{"body":"boy"}', '2026-01-01T00:00:00Z')));
select pg_temp.want('a newer figure is kept', (select look ->> 'body' = 'boy' from save_character('00000000-0000-0000-0000-000000000003', '{"body":"boy"}', '2026-01-03T00:00:00Z')));
select pg_temp.want('a clock that is ahead does not win for ever', (select changed_at <= now() from save_character('00000000-0000-0000-0000-000000000003', '{"body":"girl"}', '2090-01-01T00:00:00Z')));
select pg_temp.refused('child cannot save a figure for another child', $$select save_character('00000000-0000-0000-0000-000000000004', '{"body":"boy"}', now())$$);
do $$ begin
  begin perform save_character('00000000-0000-0000-0000-000000000003', '{"note":"x"}', now()); exception when check_violation then raise notice 'ok: only a figure can be saved'; return; end;
  raise exception 'FAILED (was allowed): something that is not a figure';
end $$;
select pg_temp.be(4);
select pg_temp.want('child cannot see the figure of another child', (select count(*) = 0 from characters));
select pg_temp.be(1);
select pg_temp.want('teacher cannot see figures', (select count(*) = 0 from characters));
select pg_temp.refused('teacher cannot change a figure', $$select save_character('00000000-0000-0000-0000-000000000003', '{"body":"boy"}', now())$$);
select pg_temp.be(2);
reset role; set role anon;
select pg_temp.refused('visitor cannot see figures', 'select * from characters');
select pg_temp.refused('visitor cannot see openings', 'select * from openings');
select pg_temp.refused('visitor sees nothing', 'select * from students');
select pg_temp.refused('visitor cannot save', $$select save_progress('[]')$$);
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-000000000003';
select pg_temp.want('removing a login removes the child''s data', (select count(*) = 0 from progress) and (select count(*) = 0 from characters) and (select count(*) = 1 from students));
