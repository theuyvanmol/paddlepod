-- Access-rule tests. Run on a scratch database after supabase_stub.sql, the migration and seed.sql:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql | grep -E 'PASS|FAIL'
-- Each check prints PASS or FAIL. Nothing here should ever run against the live database.
\set QUIET on
create schema t;
grant usage on schema t to anon, authenticated;
create function t.ok(cond boolean, label text) returns void language plpgsql as $$
begin raise notice '% %', case when cond then 'PASS' else 'FAIL' end, label; end $$;
create function t.raises(q text, label text) returns void language plpgsql as $$
begin execute q; raise notice 'FAIL % (no error)', label;
exception when others then raise notice 'PASS % (%)', label, left(sqlerrm, 60); end $$;
grant execute on all functions in schema t to anon, authenticated;

-- people: one of each role (sign-up trigger makes the profile and family)
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'parent.a@example.com', '{"full_name":"Parent A"}'),
  ('00000000-0000-0000-0000-00000000000b', 'parent.b@example.com', '{"full_name":"Parent B"}'),
  ('00000000-0000-0000-0000-0000000000a1', 'teacher1@example.com', '{"full_name":"Teacher One"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'teacher2@example.com', '{"full_name":"Teacher Two"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'coord@example.com', '{"full_name":"Coord"}'),
  ('00000000-0000-0000-0000-0000000000d1', 'office@example.com', '{"full_name":"Office"}'),
  ('00000000-0000-0000-0000-0000000000e1', 'boss@example.com', '{"full_name":"Boss"}');
update profiles set role = 'teacher' where id in ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-0000000000a2');
update profiles set role = 'coordinator' where id = '00000000-0000-0000-0000-0000000000c1';
update profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';
update profiles set role = 'super' where id = '00000000-0000-0000-0000-0000000000e1';
delete from families where owner in (select id from profiles where role <> 'parent');
select t.ok((select count(*) from staff) = 5, 'staff roles create staff records');
update staff set id = '10000000-0000-0000-0000-000000000001' where profile_id = '00000000-0000-0000-0000-0000000000a1';
update staff set id = '10000000-0000-0000-0000-000000000002' where profile_id = '00000000-0000-0000-0000-0000000000a2';
insert into swimmers (id, family_id, first_name, dob, stage_key)
  select '20000000-0000-0000-0000-00000000000a', id, 'Ava', '2024-01-10', 'B&T - 18-30' from families where owner = '00000000-0000-0000-0000-00000000000a';
insert into swimmers (id, family_id, first_name, dob, stage_key)
  select '20000000-0000-0000-0000-00000000000b', id, 'Ben', '2019-05-02', 'J - Stage 3' from families where owner = '00000000-0000-0000-0000-00000000000b';
insert into classes (id, venue_id, weekday, start_time, stage_key, capacity, teacher_id) values
  ('30000000-0000-0000-0000-000000000001', 'killingworth', 2, '09:30', 'B&T - 18-30', 2, '10000000-0000-0000-0000-000000000001');
insert into class_enrolments (class_id, swimmer_id) values ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-00000000000a');
insert into observations (id, teacher_id, observer_name, obs_date, scores) values
  ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Theresa', '2026-11-01', '{"safety":3}'),
  ('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Theresa', '2026-11-02', '{"safety":2}');
insert into coord_log (teacher_id, recorded_by_name, note) values ('10000000-0000-0000-0000-000000000002', 'Zoe', 'Late to poolside');

-------------------------------------------------------------------------------
-- website visitor (not signed in)
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t.ok((select count(*) from venues) = 2, 'anon reads venues');
select t.ok((select count(*) from classes) = 1, 'anon reads the timetable');
select t.ok((select count(*) from bookings) = 0, 'anon sees no bookings');
select t.ok((select count(*) from swimmers) = 0, 'anon sees no swimmers');
select t.ok((select count(*) from profiles) = 0, 'anon sees no profiles');
select t.ok((select count(*) from observations) = 0, 'anon sees no observations');
select t.ok((create_booking(jsonb_build_object('session_key','open|Killingworth|2027-01-09|09:30','kind','open','venue_id','killingworth',
  'date','2027-01-09','time','09:30','title','Open swim','swimmers','[{"name":"Guest kid"}]'::jsonb,'adults',1,
  'contact','{"name":"Guest","email":"guest@example.com"}'::jsonb)))->>'ref' like 'PP-%', 'anon can book as a guest');
select t.ok((create_booking(jsonb_build_object('session_key','open|Killingworth|2027-01-09|09:30','kind','open','venue_id','killingworth',
  'date','2027-01-09','time','09:30','swimmers','[{"name":"x"}]'::jsonb)))->>'error' = 'Add an email address', 'guest booking needs an email');
select t.ok((select sum(taken) from session_taken(array['open|Killingworth|2027-01-09|09:30'])) = 2, 'anon sees place counts only');
select t.raises($q$ insert into bookings (ref, session_key, kind, venue_id, date, time, title) values ('X','k','open','killingworth','2027-01-01','09:00','x') $q$, 'anon cannot write bookings directly');
insert into enquiries (name, email, message) values ('Visitor', 'v@example.com', 'Do you have lessons on Saturdays?');
select t.ok(true, 'anon can send an enquiry');
insert into waitlist (stage_key, venue_id, contact) values ('J - Stage 3', 'shiremoor', '{"email":"w@example.com"}');
select t.ok(true, 'anon can join a waiting list');
select t.raises($q$ insert into enquiries (name, message, status) values ('x','y','closed') $q$, 'anon cannot set enquiry status');
select t.raises($q$ select * from audit_log $q$, 'anon cannot read the audit log');
reset role;

-------------------------------------------------------------------------------
-- parent A
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select t.ok((select count(*) from families) = 1, 'parent sees only their family');
select t.ok((select count(*) from swimmers) = 1 and (select first_name from swimmers) = 'Ava', 'parent sees only their swimmers');
select t.ok((create_booking(jsonb_build_object('session_key','30000000-0000-0000-0000-000000000001|2027-01-12','kind','lesson','venue_id','killingworth',
  'date','2027-01-12','time','09:30','swimmers','[{"name":"Ava","age":35}]'::jsonb)))->>'price_pence' = '1450', 'parent books a lesson, price set by the database');
select t.ok((create_booking(jsonb_build_object('session_key','30000000-0000-0000-0000-000000000001|2027-01-12','kind','lesson','venue_id','killingworth',
  'date','2027-01-12','time','09:30','swimmers','[{"name":"Ava2"},{"name":"Ava3"}]'::jsonb)))->>'error' = 'Not enough places left', 'class capacity is enforced');
select t.ok((create_booking(jsonb_build_object('session_key','open|K|2020-01-01|09:30','kind','open','venue_id','killingworth',
  'date','2020-01-01','time','09:30','swimmers','[{"name":"Ava"}]'::jsonb)))->>'error' is not null, 'past sessions cannot be booked');
select t.ok((select count(*) from bookings) = 1, 'parent sees only their bookings');
select t.ok(cancel_booking((select ref from bookings limit 1)), 'parent cancels their own booking');
select t.raises($q$ update profiles set role = 'admin' where id = auth.uid() $q$, 'parent cannot make themselves admin');
update profiles set phone = '07700 900000' where id = auth.uid();
select t.ok((select phone from profiles where id = auth.uid()) = '07700 900000', 'parent edits their own details');
insert into swimmers (family_id, first_name) values (my_family_id(), 'Arlo');
select t.ok((select count(*) from swimmers) = 2, 'parent adds a swimmer');
reset role;
select set_config('t.famb', (select id::text from families where owner = '00000000-0000-0000-0000-00000000000b'), false);
set role authenticated;
select t.raises(format($q$ insert into swimmers (family_id, first_name) values (%L, 'Sneaky') $q$, current_setting('t.famb')), 'parent cannot add to another family');
select t.ok((select count(*) from observations) = 0 and (select count(*) from staff) = 0, 'parent sees no staff records');
select t.ok((select count(*) from enquiries) = 0, 'parent cannot read enquiries');
reset role;

-- parent B cannot touch parent A's booking
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select t.ok(not cancel_booking((select ref from public.bookings where kind = 'open' limit 1)), 'parent cannot cancel someone else''s booking');
reset role;
select t.ok((select status from bookings where kind = 'open') = 'confirmed', 'guest booking still confirmed');

-------------------------------------------------------------------------------
-- teacher one
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t.ok((select count(*) from observations) = 1, 'teacher sees only their own observations');
select t.ok((select count(*) from coord_log) = 0, 'teacher does not see others'' log entries');
select t.ok((select count(*) from swimmers) = 1, 'teacher sees swimmers in their own classes only');
select t.ok((select count(*) from families) = 0, 'teacher cannot see family contact details');
select t.ok((select count(*) from staff) = 5, 'teacher sees the staff list');
select t.ok(respond('observations', '40000000-0000-0000-0000-000000000001', 'Thanks, will work on it'), 'teacher responds to their observation');
select t.ok(not respond('observations', '40000000-0000-0000-0000-000000000002', 'hijack'), 'teacher cannot respond on another teacher''s observation');
update observations set scores = '{"safety":4}';
select t.ok((select scores->>'safety' from observations) = '3', 'teacher cannot change their own scores');
select t.raises($q$ insert into observations (teacher_id, observer_name, obs_date) values ('10000000-0000-0000-0000-000000000002','me','2026-11-03') $q$, 'teacher cannot write observations');
select t.raises($q$ update profiles set role = 'super' where id = auth.uid() $q$, 'teacher cannot raise their role');
reset role;

-------------------------------------------------------------------------------
-- Classroom: quiz marking is done by the database
insert into cr_items (id, space_id, type, title, quiz, pass, cpd)
  select '50000000-0000-0000-0000-000000000001', id, 'quiz', 'Safety quiz', '[{"q":"Where do you stand?","o":["A","B"],"a":1},{"q":"Ratio?","o":["1:8","1:20"],"a":0}]', 2, true from cr_spaces limit 1;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t.ok((select count(*) from cr_spaces) = 1, 'teacher sees the all-teachers space');
select t.ok((complete_item('50000000-0000-0000-0000-000000000001', array[0,0]))->>'done' = 'false', 'wrong quiz answers are returned');
select t.ok((complete_item('50000000-0000-0000-0000-000000000001', array[1,0]))->>'done' = 'true', 'right quiz answers pass');
select t.ok((select count(*) from training where kind = 'cpd') = 1, 'passing logs CPD');
update cr_work set score = 99 where staff_id = my_staff_id();
select t.ok((select score from cr_work where staff_id = my_staff_id()) = 2, 'teacher cannot change their own mark');
insert into cr_posts (space_id, author_name, body, author_id) select id, 'Teacher One', 'Hello team', auth.uid() from cr_spaces limit 1;
select t.ok((select count(*) from cr_posts) = 1, 'teacher posts to the stream');
reset role;

-------------------------------------------------------------------------------
-- coordinator
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.ok((select count(*) from observations) = 2, 'coordinator sees all observations');
insert into observations (teacher_id, observer_name, obs_date, scores) values ('10000000-0000-0000-0000-000000000002', 'Zoe', '2026-12-01', '{"safety":3}');
select t.ok((select count(*) from observations) = 3, 'coordinator records an observation');
select t.ok((select count(*) from swimmers) >= 2, 'coordinator sees swimmers');
update profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000a1';
select t.raises($q$ update profiles set role = 'admin' where id = auth.uid() $q$, 'coordinator cannot raise their own role');
reset role;
select t.ok((select role from profiles where id = '00000000-0000-0000-0000-0000000000a1') = 'teacher', 'coordinator cannot change a teacher''s role');
set role authenticated;
select t.ok((select count(*) from enquiries) = 0, 'coordinator does not see the office inbox');
reset role;

-------------------------------------------------------------------------------
-- office admin
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000d1', false);
select t.ok((select count(*) from bookings) = 2, 'office sees all bookings');
select t.ok((select count(*) from enquiries) = 1, 'office reads enquiries');
update profiles set role = 'coordinator' where id = '00000000-0000-0000-0000-0000000000a2';
select t.ok((select role from profiles where id = '00000000-0000-0000-0000-0000000000a2') = 'coordinator', 'office promotes a teacher');
select t.raises($q$ update profiles set role = 'super' where id = auth.uid() $q$, 'office cannot make a super admin');
select t.ok(cancel_booking((select ref from bookings where kind = 'open')), 'office cancels any booking');
select t.ok((select count(*) from audit_log where table_name = 'bookings') >= 3, 'changes are in the audit log');
reset role;

-- super admin
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
update profiles set role = 'super' where id = '00000000-0000-0000-0000-0000000000d1';
select t.ok((select role from profiles where id = '00000000-0000-0000-0000-0000000000d1') = 'super', 'super admin can make another super admin');
reset role;
