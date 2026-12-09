-- PaddlePod: complete database setup. Paste all of this into Supabase > SQL Editor > New query, then Run.
-- Generated from migrations/ and seed.sql by build_setup.sh. Run it once on a new project.

-- PaddlePod database: first migration.
-- Run once in Supabase (SQL Editor, or `supabase db push`). Safe to read top to bottom:
--   1. reference data (venues, stages, terms)        4. staff records (observations, log, training, matrix, certificates)
--   2. people (profiles, families, swimmers, staff)   5. Classroom and whiteboards
--   3. timetable, bookings, waiting lists, enquiries  6. access rules (row level security) and audit log
-- Roles: parent, teacher, coordinator, admin, super. Everyone signs in with Supabase Auth.


-------------------------------------------------------------------------------
-- 1. Reference data
-------------------------------------------------------------------------------
create table public.venues (
  id text primary key,                       -- 'killingworth', 'shiremoor'
  name text not null,
  address text not null default ''
);

create table public.stages (
  key text primary key,                      -- e.g. 'B&T - 18-30', 'Stage 3'
  name text not null,
  grp text not null check (grp in ('B&T','PS','J','J+','PV')),
  min_months int,
  max_months int,
  sort int not null default 0
);

create table public.terms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts date not null,
  ends date not null,
  check (ends > starts)
);

-------------------------------------------------------------------------------
-- 2. People
-------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'parent' check (role in ('parent','teacher','coordinator','admin','super')),
  full_name text not null default '',
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,   -- set when they have a login
  full_name text not null,
  job_title text not null default 'Swim teacher',
  venues text[] not null default '{}',
  start_date date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.families (
  id uuid primary key default gen_random_uuid(),
  owner uuid unique references public.profiles(id) on delete set null,
  parent_name text not null default '',
  email text,
  phone text,
  address text,
  emergency_name text,
  emergency_phone text,
  marketing_ok boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.swimmers (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  first_name text not null,
  last_name text not null default '',
  dob date,
  medical text,
  photo_ok boolean not null default false,
  stage_key text references public.stages(key),
  created_at timestamptz not null default now()
);

-------------------------------------------------------------------------------
-- 3. Timetable, bookings, waiting lists, enquiries
-------------------------------------------------------------------------------
create table public.classes (                -- a weekly lesson slot
  id uuid primary key default gen_random_uuid(),
  venue_id text not null references public.venues(id),
  weekday smallint not null check (weekday between 0 and 6),   -- 0 = Sunday
  start_time time not null,
  duration_min int not null default 30,
  stage_key text not null references public.stages(key),
  capacity int not null check (capacity > 0),
  teacher_id uuid references public.staff(id) on delete set null,
  pool text,
  term_id uuid references public.terms(id),
  moving_up boolean not null default false,
  active boolean not null default true
);

create table public.public_sessions (        -- open swim, family swim, pool sensory, play
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('open','family','sensory','play')),
  venue_id text not null references public.venues(id),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  title text not null,
  subtitle text not null default '',
  capacity int not null check (capacity > 0),
  price_pence int not null default 0,
  active boolean not null default true
);

create table public.class_enrolments (       -- ongoing places in a weekly class
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  swimmer_id uuid not null references public.swimmers(id) on delete cascade,
  from_date date not null default current_date,
  to_date date,
  status text not null default 'active' check (status in ('active','left','moved')),
  leave_reason text,
  unique (class_id, swimmer_id, from_date)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  family_id uuid references public.families(id) on delete set null,
  session_key text not null,                  -- '<class uuid>|<date>' or '<public session uuid>|<date>'
  kind text not null check (kind in ('lesson','open','family','sensory','play')),
  venue_id text not null references public.venues(id),
  date date not null,
  time time not null,
  title text not null,
  swimmers jsonb not null default '[]',       -- [{name, dob, age}]
  adults int not null default 0,
  places int not null default 1,
  contact jsonb not null default '{}',        -- {name, email, phone} for guest bookings
  price_pence int not null default 0,
  status text not null default 'confirmed' check (status in ('confirmed','check','cancelled')),
  flags jsonb not null default '[]',          -- age-gap / too-young checks for the office
  source text not null default 'website' check (source in ('website','office','parent')),
  paid boolean not null default false,
  emails text[] not null default '{}',          -- which emails have been sent ('booking','cancel'), so none go twice
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index bookings_session on public.bookings(session_key) where status <> 'cancelled';
create index bookings_family on public.bookings(family_id);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'waiting' check (type in ('waiting','move','moveup')),
  family_id uuid references public.families(id) on delete cascade,
  swimmer_id uuid references public.swimmers(id) on delete cascade,
  kind text not null default 'lesson',
  stage_key text references public.stages(key),
  venue_id text references public.venues(id),
  day_pref text,                              -- 'any', 'weekday', 'weekend', or a weekday name
  session_key text,
  contact jsonb not null default '{}',
  status text not null default 'waiting' check (status in ('waiting','offered','done','removed')),
  note text,
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  topic text,
  message text not null default '',
  status text not null default 'new' check (status in ('new','replied','closed')),
  handled_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-------------------------------------------------------------------------------
-- 4. Staff records
-------------------------------------------------------------------------------
create table public.observations (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.staff(id) on delete cascade,
  observer_name text not null,
  observer_id uuid references public.profiles(id),
  obs_date date not null,
  obs_time time,
  venue_id text references public.venues(id),
  stage_key text references public.stages(key),
  focus text,
  obs_type text not null default 'Standard' check (obs_type in ('Standard','New teacher')),
  status text not null default 'Completed' check (status in ('Planned','Completed','Follow Up Needed','Rescheduled','Cancelled')),
  scores jsonb not null default '{}',         -- {safety:1-4, plan:..., ...}
  saw jsonb not null default '{}',            -- what the observer saw, per area
  actions jsonb not null default '{}',        -- agreed action or support, per area
  strengths text, development text,
  follow_up boolean not null default false,
  next_review date,
  pathway text,
  teacher_response text,
  created_at timestamptz not null default now()
);

create table public.coord_log (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.staff(id) on delete cascade,
  log_date date not null default current_date,
  venue_id text references public.venues(id),
  recorded_by_name text not null,
  recorded_by_role text not null default 'Coordinator' check (recorded_by_role in ('Coordinator','Pool lead','Manager')),
  area text, area_label text,
  kind text not null default 'concern' check (kind in ('concern','positive')),
  note text not null,
  support text,
  follow_up text,
  due date,
  status text not null default 'open' check (status in ('open','resolved','ongoing')),
  done_by text, outcome text,
  teacher_response text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  name text not null,
  issued date,
  expires date,
  file_path text
);

create table public.training (               -- CPD, goals, reviews, induction steps, development needs
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  kind text not null check (kind in ('cpd','goal','review','induction','need')),
  title text not null,
  on_date date default current_date,
  detail jsonb not null default '{}',
  created_by uuid default auth.uid()
);

create table public.matrix (                 -- stage-by-stage sign-off
  staff_id uuid not null references public.staff(id) on delete cascade,
  stage_key text not null references public.stages(key),
  level text not null check (level in ('shadowed','supported','signed_off')),
  on_date date not null default current_date,
  signed_by text,
  primary key (staff_id, stage_key)
);

-------------------------------------------------------------------------------
-- 5. Classroom and whiteboards
-------------------------------------------------------------------------------
create table public.cr_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null, description text not null default '', color text not null default '#00223a',
  everyone boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.cr_members (
  space_id uuid references public.cr_spaces(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete cascade,
  primary key (space_id, staff_id)
);
create table public.boards (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.cr_spaces(id) on delete cascade,
  title text not null default 'Untitled board',
  pages jsonb not null default '[]',
  thumb text,
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create table public.cr_items (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.cr_spaces(id) on delete cascade,
  topic text not null default 'General',
  type text not null check (type in ('material','task','quiz')),
  title text not null, body text not null default '',
  links jsonb not null default '[]',
  due date, ack boolean not null default false, cpd boolean not null default false,
  quiz jsonb, pass int,
  board_id uuid references public.boards(id) on delete set null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create table public.cr_work (
  item_id uuid references public.cr_items(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete cascade,
  status text not null check (status in ('submitted','returned','done')),
  answer text, link text, score int, feedback text,
  at timestamptz not null default now(),
  primary key (item_id, staff_id)
);
create table public.cr_posts (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.cr_spaces(id) on delete cascade,
  author_id uuid default auth.uid(), author_name text not null,
  body text not null, created_at timestamptz not null default now()
);
create table public.cr_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.cr_posts(id) on delete cascade,
  author_id uuid default auth.uid(), author_name text not null,
  body text not null, created_at timestamptz not null default now()
);

-------------------------------------------------------------------------------
-- 6. Helpers, sign-up, booking functions, access rules, audit log
-------------------------------------------------------------------------------
create function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select coalesce((select role from profiles where id = auth.uid()), 'anon') $$;
create function public.is_staff() returns boolean language sql stable as $$ select public.my_role() in ('teacher','coordinator','admin','super') $$;
create function public.is_manager() returns boolean language sql stable as $$ select public.my_role() in ('coordinator','admin','super') $$;
create function public.is_office() returns boolean language sql stable as $$ select public.my_role() in ('admin','super') $$;
create function public.my_staff_id() returns uuid language sql stable security definer set search_path = public as
$$ select id from staff where profile_id = auth.uid() $$;
create function public.my_family_id() returns uuid language sql stable security definer set search_path = public as
$$ select id from families where owner = auth.uid() $$;
create function public.in_space(s uuid) returns boolean language sql stable security definer set search_path = public as
$$ select public.is_manager() or exists (select 1 from cr_spaces where id = s and everyone and public.is_staff())
          or exists (select 1 from cr_members where space_id = s and staff_id = public.my_staff_id()) $$;
create function public.teaches_swimmer(sw uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from class_enrolments e join classes c on c.id = e.class_id
                  where e.swimmer_id = sw and e.status = 'active' and c.teacher_id = public.my_staff_id()) $$;

alter table public.waitlist alter column family_id set default public.my_family_id();

-- every new sign-up gets a parent profile and a family; staff roles are given by an admin
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name) values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  insert into families (owner, parent_name, email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- nobody can raise their own role; only admins and super admins change roles (super only can make super)
create function public.guard_role() returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and current_user in ('anon','authenticated') then  -- the SQL editor and server code may set roles
    if not public.is_office() then raise exception 'Only an admin can change roles'; end if;
    if (new.role = 'super' or old.role = 'super') and public.my_role() <> 'super' then raise exception 'Only a super admin can change super admin roles'; end if;
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles for each row execute function public.guard_role();

-- giving someone a staff role creates their staff record, so they appear in rotas, observations and Classroom
create function public.ensure_staff() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role in ('teacher','coordinator','admin','super') and not exists (select 1 from staff where profile_id = new.id) then
    insert into staff (profile_id, full_name, job_title)
    values (new.id, coalesce(nullif(new.full_name,''), new.email), case new.role when 'teacher' then 'Swim teacher' when 'coordinator' then 'Coordinator' else 'Office' end);
  end if;
  return new;
end $$;
create trigger profiles_ensure_staff after update of role on public.profiles for each row execute function public.ensure_staff();

-- live availability: how many places are taken per session (no personal data leaves the database)
create function public.session_taken(keys text[]) returns table(session_key text, taken int) language sql stable security definer set search_path = public as
$$ select b.session_key, sum(b.places)::int from bookings b where b.session_key = any(keys) and b.status <> 'cancelled' group by b.session_key $$;

-- default capacity and price per kind, used while the timetable is still generated by the website
create table public.session_types (
  kind text primary key check (kind in ('lesson','open','family','sensory','play')),
  capacity int not null check (capacity > 0),
  price_pence int not null default 0,
  per text not null default 'swimmer' check (per in ('swimmer','person','area'))
);
alter table public.session_types enable row level security;
create policy read_all on public.session_types for select using (true);
create policy office_write on public.session_types for all using (public.is_office()) with check (public.is_office());

-- create a booking safely: locks the session, checks places, works out the price, makes the reference.
-- session_key is a class or public session uuid followed by |date, or the website's own session id.
create function public.create_booking(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare k text := p->>'session_key'; kd text := p->>'kind'; st session_types; cap int; used int; need int; nsw int; nad int; r text; b bookings; head text;
begin
  select * into st from session_types where kind = kd;
  if st is null then return jsonb_build_object('error','Unknown session type'); end if;
  if not exists (select 1 from venues where id = p->>'venue_id') then return jsonb_build_object('error','Unknown venue'); end if;
  if (p->>'date')::date < current_date then return jsonb_build_object('error','That session has already happened'); end if;
  nsw := jsonb_array_length(coalesce(p->'swimmers','[]'));
  nad := greatest(0, coalesce((p->>'adults')::int, 0));
  if nsw = 0 and kd <> 'family' then return jsonb_build_object('error','Add at least one swimmer'); end if;
  if coalesce(p->'contact'->>'email','') = '' and auth.uid() is null then return jsonb_build_object('error','Add an email address'); end if;
  head := split_part(k,'|',1);
  cap := st.capacity;
  if head ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    if kd = 'lesson' then select capacity into cap from classes where id = head::uuid and active;
    else select capacity into cap from public_sessions where id = head::uuid and active; end if;
    if cap is null then return jsonb_build_object('error','Session not found'); end if;
  end if;
  need := case st.per when 'area' then 1 when 'person' then nsw + nad else nsw end;
  perform pg_advisory_xact_lock(hashtext(k));
  select coalesce(sum(places),0) into used from bookings where session_key = k and status <> 'cancelled';
  if used + need > cap then return jsonb_build_object('error','Not enough places left','left', greatest(0, cap - used)); end if;
  loop
    r := 'PP-' || upper(substr(md5(gen_random_uuid()::text),1,6));
    exit when not exists (select 1 from bookings where ref = r);
  end loop;
  insert into bookings (ref, family_id, session_key, kind, venue_id, date, time, title, swimmers, adults, places, contact, price_pence, status, flags, source)
  values (r, public.my_family_id(), k, kd, p->>'venue_id', (p->>'date')::date, (p->>'time')::time, coalesce(p->>'title', kd),
          coalesce(p->'swimmers','[]'), nad, need, coalesce(p->'contact','{}'),
          st.price_pence * need,
          case when jsonb_array_length(coalesce(p->'flags','[]')) > 0 then 'check' else 'confirmed' end,
          coalesce(p->'flags','[]'), case when public.is_office() then 'office' when auth.uid() is null then 'website' else 'parent' end)
  returning * into b;
  return jsonb_build_object('ref', b.ref, 'id', b.id, 'status', b.status, 'price_pence', b.price_pence);
end $$;

-- a parent cancels their own booking; the office can cancel any
create function public.cancel_booking(booking_ref text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  update bookings set status = 'cancelled'
   where ref = booking_ref and status <> 'cancelled' and (public.is_office() or family_id = public.my_family_id());
  return found;
end $$;

-- a teacher adds their response to their own observation or log entry (and nothing else)
create function public.respond(tbl text, row_id uuid, response text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if tbl = 'observations' then update observations set teacher_response = response where id = row_id and teacher_id = public.my_staff_id();
  elsif tbl = 'coord_log' then update coord_log set teacher_response = response where id = row_id and teacher_id = public.my_staff_id();
  else raise exception 'Unknown table'; end if;
  return found;
end $$;

-- access rules -----------------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['venues','stages','terms','profiles','staff','families','swimmers','classes','public_sessions','class_enrolments',
    'bookings','waitlist','enquiries','observations','coord_log','certificates','training','matrix',
    'cr_spaces','cr_members','boards','cr_items','cr_work','cr_posts','cr_comments'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- public timetable and reference data: anyone can read, the office edits
create policy read_all on public.venues for select using (true);
create policy read_all on public.stages for select using (true);
create policy read_all on public.terms for select using (true);
create policy read_active on public.classes for select using (active or public.is_staff());
create policy read_active on public.public_sessions for select using (active or public.is_staff());
create policy office_write on public.venues for all using (public.is_office()) with check (public.is_office());
create policy office_write on public.stages for all using (public.is_office()) with check (public.is_office());
create policy office_write on public.terms for all using (public.is_office()) with check (public.is_office());
create policy office_write on public.classes for all using (public.is_office()) with check (public.is_office());
create policy office_write on public.public_sessions for all using (public.is_office()) with check (public.is_office());

-- profiles: you see your own; managers see all; admins edit (role changes are guarded above)
create policy own_or_manager on public.profiles for select using (id = auth.uid() or public.is_manager());
create policy edit_own on public.profiles for update using (id = auth.uid() or public.is_office()) with check (id = auth.uid() or public.is_office());

-- staff list: all staff can see who works here (for rota and cover); the office edits
create policy staff_read on public.staff for select using (public.is_staff());
create policy office_write on public.staff for all using (public.is_office()) with check (public.is_office());

-- families and swimmers: the parent, the office and coordinators; teachers see swimmers in their own classes
create policy family_read on public.families for select using (owner = auth.uid() or public.is_manager());
create policy family_edit on public.families for update using (owner = auth.uid() or public.is_office()) with check (owner = auth.uid() or public.is_office());
create policy family_office on public.families for insert with check (public.is_office());
create policy swimmer_read on public.swimmers for select using (family_id = public.my_family_id() or public.is_manager() or public.teaches_swimmer(id));
create policy swimmer_write on public.swimmers for all using (family_id = public.my_family_id() or public.is_office()) with check (family_id = public.my_family_id() or public.is_office());
create policy enrol_read on public.class_enrolments for select using (public.is_staff() or swimmer_id in (select id from public.swimmers where family_id = public.my_family_id()));
create policy enrol_office on public.class_enrolments for all using (public.is_office()) with check (public.is_office());

-- bookings: created through create_booking(); parents see their own; staff see all; the office edits
create policy booking_read on public.bookings for select using (family_id = public.my_family_id() or public.is_staff());
create policy booking_office on public.bookings for update using (public.is_office()) with check (public.is_office());

-- waiting list and enquiries: anyone can ask (website), parents see their own, staff see all, office manages
create policy wait_insert on public.waitlist for insert with check (status = 'waiting' and (family_id is null or family_id = public.my_family_id() or public.is_office()));
create policy wait_read on public.waitlist for select using (family_id = public.my_family_id() or public.is_staff());
create policy wait_office on public.waitlist for update using (public.is_office()) with check (public.is_office());
create policy wait_delete on public.waitlist for delete using (public.is_office() or family_id = public.my_family_id());
create policy enq_insert on public.enquiries for insert with check (status = 'new' and handled_by is null);
create policy enq_read on public.enquiries for select using (public.is_office());
create policy enq_office on public.enquiries for update using (public.is_office()) with check (public.is_office());

-- staff records: coordinators, admins and super admins write; a teacher reads their own (and responds via respond())
create policy own_or_manager on public.observations for select using (public.is_manager() or teacher_id = public.my_staff_id());
create policy manager_write on public.observations for all using (public.is_manager()) with check (public.is_manager());
create policy own_or_manager on public.coord_log for select using (public.is_manager() or teacher_id = public.my_staff_id());
create policy manager_write on public.coord_log for all using (public.is_manager()) with check (public.is_manager());
create policy own_or_manager on public.certificates for select using (public.is_manager() or staff_id = public.my_staff_id());
create policy manager_write on public.certificates for all using (public.is_manager()) with check (public.is_manager());
create policy own_or_manager on public.training for select using (public.is_manager() or staff_id = public.my_staff_id());
create policy manager_write on public.training for all using (public.is_manager()) with check (public.is_manager());
create policy staff_read on public.matrix for select using (public.is_staff());     -- everyone sees who can cover what
create policy manager_write on public.matrix for all using (public.is_manager()) with check (public.is_manager());

-- Classroom: staff see spaces they belong to; managers run them; teachers hand in their own work and post
create policy space_read on public.cr_spaces for select using (public.in_space(id));
create policy manager_write on public.cr_spaces for all using (public.is_manager()) with check (public.is_manager());
create policy member_read on public.cr_members for select using (public.is_staff());
create policy manager_write on public.cr_members for all using (public.is_manager()) with check (public.is_manager());
create policy item_read on public.cr_items for select using (public.in_space(space_id));
create policy manager_write on public.cr_items for all using (public.is_manager()) with check (public.is_manager());
create policy work_read on public.cr_work for select using (public.is_manager() or staff_id = public.my_staff_id());
create policy work_hand_in on public.cr_work for insert with check (staff_id = public.my_staff_id() and status = 'submitted' and score is null and feedback is null);
create policy work_resubmit on public.cr_work for update using (staff_id = public.my_staff_id() and status = 'returned') with check (staff_id = public.my_staff_id() and status = 'submitted');
create policy work_review on public.cr_work for update using (public.is_manager()) with check (public.is_manager());
create policy post_read on public.cr_posts for select using (public.in_space(space_id));
create policy post_write on public.cr_posts for insert with check (public.in_space(space_id) and author_id = auth.uid());
create policy post_manage on public.cr_posts for delete using (public.is_manager() or author_id = auth.uid());
create policy cm_read on public.cr_comments for select using (exists (select 1 from public.cr_posts p where p.id = post_id and public.in_space(p.space_id)));
create policy cm_write on public.cr_comments for insert with check (author_id = auth.uid() and exists (select 1 from public.cr_posts p where p.id = post_id and public.in_space(p.space_id)));
create policy board_read on public.boards for select using (public.in_space(space_id));
create policy board_write on public.boards for insert with check (public.in_space(space_id));
create policy board_edit on public.boards for update using (public.in_space(space_id)) with check (public.in_space(space_id));
create policy board_delete on public.boards for delete using (public.is_manager());

-- quizzes and read-and-confirm tasks are marked by the database, so a teacher cannot mark their own work done
create function public.complete_item(item uuid, answers int[] default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare it cr_items; me uuid := public.my_staff_id(); sc int := 0; i int; ok boolean;
begin
  select * into it from cr_items where id = item;
  if it is null or me is null or not public.in_space(it.space_id) then raise exception 'Not allowed'; end if;
  if it.type = 'quiz' then
    for i in 0 .. jsonb_array_length(it.quiz) - 1 loop
      if answers[i+1] = (it.quiz->i->>'a')::int then sc := sc + 1; end if;
    end loop;
    ok := sc >= coalesce(it.pass, jsonb_array_length(it.quiz));
  elsif it.type = 'task' and it.ack then ok := true;
  else raise exception 'This task needs work handed in'; end if;
  insert into cr_work (item_id, staff_id, status, score) values (item, me, case when ok then 'done' else 'returned' end, case when it.type='quiz' then sc end)
  on conflict (item_id, staff_id) do update set status = excluded.status, score = excluded.score, at = now();
  if ok and it.cpd then insert into training (staff_id, kind, title, detail) values (me, 'cpd', 'Classroom: ' || it.title, jsonb_build_object('item', item, 'score', sc)); end if;
  return jsonb_build_object('done', ok, 'score', sc);
end $$;

-- audit log: who changed what, for the records that matter
create table public.audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor uuid default auth.uid(),
  action text not null,
  table_name text not null,
  row_id text,
  detail jsonb
);
alter table public.audit_log enable row level security;
create policy office_read on public.audit_log for select using (public.is_office());
create function public.audit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (action, table_name, row_id, detail)
  values (tg_op, tg_table_name, coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
          case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','bookings','swimmers','families','observations','coord_log','certificates','training','matrix','classes','class_enrolments'] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.audit()', t);
  end loop;
end $$;

-- table permissions for the API roles (row level security above decides which rows)
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant insert on public.waitlist, public.enquiries to anon;
grant usage on all sequences in schema public to anon, authenticated;
revoke all on public.audit_log from anon;
grant execute on function public.session_taken(text[]), public.create_booking(jsonb) to anon, authenticated;
grant execute on function public.cancel_booking(text), public.respond(text,uuid,text), public.complete_item(uuid,int[]) to authenticated;

-- PaddlePod starting data. Run after the migration (SQL Editor: paste and Run).
insert into public.venues (id, name, address) values
  ('killingworth', 'Killingworth', 'Silverbirch Drive, Camperdown Industrial Estate, NE12 5AB'),
  ('shiremoor', 'Shiremoor', 'Algernon Industrial Estate, New York Road, NE27 0NB')
on conflict (id) do update set name = excluded.name, address = excluded.address;

insert into public.stages (key, name, grp, min_months, max_months, sort) values
  ('B&T - 0-9', 'Babies 0–9 months', 'B&T', 0, 9, 1),
  ('B&T - 9-18', 'Babies 9–18 months', 'B&T', 9, 18, 2),
  ('B&T - 18-30', 'Toddlers 18–30 months', 'B&T', 18, 30, 3),
  ('B&T - 30-36', 'Toddlers 30–36 months', 'B&T', 30, 36, 4),
  ('PS - Red', 'Pre-school Red', 'PS', 36, 60, 5),
  ('PS - Orange', 'Pre-school Orange', 'PS', 36, 60, 6),
  ('PS - Yellow', 'Pre-school Yellow', 'PS', 36, 60, 7),
  ('PS - Green', 'Pre-school Green', 'PS', 36, 60, 8),
  ('PS - Blue', 'Pre-school Blue', 'PS', 36, 60, 9),
  ('J - Stage 1', 'Junior Stage 1', 'J', 48, 200, 10),
  ('J - Stage 2', 'Junior Stage 2', 'J', 48, 200, 11),
  ('J - Stage 3', 'Junior Stage 3', 'J', 48, 200, 12),
  ('J - Stage 4', 'Junior Stage 4', 'J', 48, 200, 13),
  ('J - Stage 5', 'Junior Stage 5', 'J', 48, 200, 14),
  ('J - Stage 6', 'Junior Stage 6', 'J', 48, 200, 15),
  ('J+ - Stage 7', 'Junior Stage 7', 'J+', 60, 200, 16),
  ('J+ - Stage 8', 'Junior Stage 8', 'J+', 60, 200, 17),
  ('J+ - Pre-Comp 9', 'Pre-Comp 9', 'J+', 60, 200, 18),
  ('J+ - Pre-Comp 10', 'Pre-Comp 10', 'J+', 60, 200, 19),
  ('J+ - SwimFit', 'Junior SwimFit', 'J+', 60, 200, 20)
on conflict (key) do update set name = excluded.name, grp = excluded.grp, min_months = excluded.min_months, max_months = excluded.max_months, sort = excluded.sort;

-- places and prices per session type (change prices here or in the staff portal later)
insert into public.session_types (kind, capacity, price_pence, per) values
  ('lesson', 8, 1450, 'swimmer'),
  ('open', 40, 375, 'person'),
  ('family', 6, 2200, 'area'),
  ('sensory', 14, 375, 'person'),
  ('play', 30, 0, 'person')
on conflict (kind) do update set capacity = excluded.capacity, price_pence = excluded.price_pence, per = excluded.per;

insert into public.terms (name, starts, ends)
select 'Spring 2027', '2027-01-05', '2027-03-28' where not exists (select 1 from public.terms where name = 'Spring 2027');

insert into public.cr_spaces (name, description, color, everyone)
select 'All teachers', 'Notices, training and resources for the whole team', '#00223a', true
where not exists (select 1 from public.cr_spaces where name = 'All teachers');
