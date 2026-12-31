-- =====================================================================
-- CivicResolve — Star Schema (Fact & Dimension) for Supabase Postgres
-- Includes Auth/JWT-ready dim_user, Conformed Dimensions, Facts, Views,
-- Triggers, Row-Level Security (RLS), Storage, and Reference Seeds.
-- =====================================================================

create extension if not exists "pgcrypto";

-- =====================================================================
-- PART 1: DIMENSION TABLES (dim_*)
-- =====================================================================

-- 1.1 Date Dimension (analytics, SLA trends, monthly ward scorecards)
create table if not exists public.dim_date (
  date_key int primary key,             -- YYYYMMDD
  full_date date not null unique,
  day_of_week int not null,
  day_name text not null,
  week_of_year int not null,
  month_num int not null,
  month_name text not null,
  quarter int not null,
  year_num int not null,
  is_weekend boolean not null
);

-- Seed 2025-2028 date dimension rows
insert into public.dim_date (
  date_key, full_date, day_of_week, day_name, week_of_year,
  month_num, month_name, quarter, year_num, is_weekend
)
select
  to_char(d, 'YYYYMMDD')::int,
  d::date,
  extract(isodow from d)::int,
  to_char(d, 'Dy'),
  extract(week from d)::int,
  extract(month from d)::int,
  to_char(d, 'Mon'),
  extract(quarter from d)::int,
  extract(year from d)::int,
  extract(isodow from d) in (6, 7)
from generate_series('2025-01-01'::date, '2028-12-31'::date, interval '1 day') as d
on conflict (date_key) do nothing;

-- 1.2 Location Dimension (Conformed Tamil Nadu Geographic Hierarchy)
create table if not exists public.dim_location (
  location_key uuid primary key default gen_random_uuid(),
  district_id text not null,
  district_name text not null,
  local_body_id text not null,
  local_body_name text not null,
  local_body_type text not null default 'municipality'
    check (local_body_type in ('corporation', 'municipality', 'town_panchayat')),
  ward_id text not null,
  ward_number int not null,
  ward_label text not null,
  area_id text not null,
  area_name text not null,
  street_id text not null,
  street_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (district_id, local_body_id, ward_id, area_id, street_id)
);

create index if not exists idx_dim_location_district on public.dim_location(district_id);
create index if not exists idx_dim_location_ward on public.dim_location(ward_id);

-- 1.3 Department Dimension
create table if not exists public.dim_department (
  department_key text primary key,
  department_name text not null unique,
  escalation_email text,
  is_active boolean not null default true
);

-- 1.4 Complaint Category Dimension
create table if not exists public.dim_category (
  category_key text primary key,
  category_name text not null,
  short_name text not null,
  default_department_key text not null references public.dim_department(department_key),
  sla_hours int not null default 72,
  sub_issues text[] not null default '{}',
  is_active boolean not null default true
);

-- 1.5 Status Lifecycle Dimension
create table if not exists public.dim_status (
  status_key text primary key,
  display_label text not null unique,
  stage_order int not null unique,
  is_terminal boolean not null default false
);

-- 1.6 User Dimension (linked 1:1 with auth.users; contact details private!)
create table if not exists public.dim_user (
  user_key uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  phone_verified boolean not null default false,
  email_verified boolean not null default false,
  role text not null default 'citizen' check (role in ('citizen', 'officer', 'admin')),
  default_location_key uuid references public.dim_location(location_key),
  assigned_department_key text references public.dim_department(department_key),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- PART 2: FACT TABLES (fact_*)
-- =====================================================================

-- 2.1 Complaint Fact (grain: 1 row per ticket)
create table if not exists public.fact_complaints (
  complaint_key uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  reporter_user_key uuid references public.dim_user(user_key) on delete set null,
  location_key uuid not null references public.dim_location(location_key),
  category_key text not null references public.dim_category(category_key),
  department_key text not null references public.dim_department(department_key),
  status_key text not null default 'submitted' references public.dim_status(status_key),
  created_date_key int not null references public.dim_date(date_key),
  resolved_date_key int references public.dim_date(date_key),
  sub_issue text not null default '',
  title text not null,
  description text not null,
  landmark text,
  lat double precision not null,
  lng double precision not null,
  photo_urls text[] not null default '{}',
  -- Additive / semi-additive measures
  upvote_count int not null default 1,
  event_count int not null default 1,
  resolution_hours numeric(10, 2),
  sla_met boolean,
  -- Audit timestamps
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists idx_fact_complaints_location on public.fact_complaints(location_key, status_key);
create index if not exists idx_fact_complaints_category on public.fact_complaints(category_key);
create index if not exists idx_fact_complaints_created_date on public.fact_complaints(created_date_key);
create index if not exists idx_fact_complaints_upvotes on public.fact_complaints(upvote_count desc);

-- 2.2 Complaint Events Fact (grain: 1 row per status transition / public note)
create table if not exists public.fact_complaint_events (
  event_key uuid primary key default gen_random_uuid(),
  complaint_key uuid not null references public.fact_complaints(complaint_key) on delete cascade,
  actor_user_key uuid references public.dim_user(user_key) on delete set null,
  from_status_key text references public.dim_status(status_key),
  to_status_key text not null references public.dim_status(status_key),
  department_key text references public.dim_department(department_key),
  event_date_key int not null references public.dim_date(date_key),
  actor_role text not null default 'citizen' check (actor_role in ('citizen', 'officer', 'system')),
  public_note text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_fact_events_complaint on public.fact_complaint_events(complaint_key, created_at);

-- 2.3 Complaint Upvotes Fact (grain: 1 row per user support vote)
create table if not exists public.fact_complaint_upvotes (
  complaint_key uuid not null references public.fact_complaints(complaint_key) on delete cascade,
  user_key uuid not null references public.dim_user(user_key) on delete cascade,
  date_key int not null references public.dim_date(date_key),
  created_at timestamptz not null default now(),
  primary key (complaint_key, user_key)
);

-- =====================================================================
-- PART 3: TRIGGERS & ANALYTICAL VIEWS
-- =====================================================================

-- Keep fact_complaints.upvote_count synchronized atomically
create or replace function public.sync_fact_upvote_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT') then
    update public.fact_complaints
      set upvote_count = upvote_count + 1, updated_at = now()
      where complaint_key = new.complaint_key;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.fact_complaints
      set upvote_count = greatest(0, upvote_count - 1), updated_at = now()
      where complaint_key = old.complaint_key;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_fact_upvotes_count on public.fact_complaint_upvotes;
create trigger trg_fact_upvotes_count
after insert or delete on public.fact_complaint_upvotes
for each row execute function public.sync_fact_upvote_count();

-- Keep event_count synchronized
create or replace function public.sync_fact_event_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.fact_complaints
    set event_count = (
      select count(*) from public.fact_complaint_events where complaint_key = new.complaint_key
    ),
    updated_at = now()
    where complaint_key = new.complaint_key;
  return new;
end;
$$;

drop trigger if exists trg_fact_events_count on public.fact_complaint_events;
create trigger trg_fact_events_count
after insert on public.fact_complaint_events
for each row execute function public.sync_fact_event_count();

-- Auto-create dim_user row when Auth user signs up
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.dim_user (user_key, phone, email, phone_verified, email_verified, role)
  values (
    new.id,
    new.phone,
    new.email,
    new.phone_confirmed_at is not null,
    new.email_confirmed_at is not null,
    'citizen'
  )
  on conflict (user_key) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Analytics View: Ward Scorecard (security_invoker respects RLS)
create or replace view public.vw_ward_summary
with (security_invoker = true) as
select
  l.district_name,
  l.local_body_name,
  l.ward_number,
  l.ward_label,
  count(f.complaint_key) as total_tickets,
  count(*) filter (where s.is_terminal = false) as open_tickets,
  count(*) filter (where f.status_key = 'in_progress') as in_progress_tickets,
  count(*) filter (where s.is_terminal = true) as resolved_tickets,
  coalesce(sum(f.upvote_count), 0) as total_citizens_affected,
  round(avg(f.resolution_hours), 1) as avg_resolution_hours,
  count(*) filter (where f.sla_met = true) as sla_met_count
from public.fact_complaints f
join public.dim_location l on l.location_key = f.location_key
join public.dim_status s on s.status_key = f.status_key
group by l.district_name, l.local_body_name, l.ward_number, l.ward_label;

-- =====================================================================
-- PART 4: ROW-LEVEL SECURITY (RLS)
-- =====================================================================

alter table public.dim_date enable row level security;
alter table public.dim_location enable row level security;
alter table public.dim_department enable row level security;
alter table public.dim_category enable row level security;
alter table public.dim_status enable row level security;
alter table public.dim_user enable row level security;
alter table public.fact_complaints enable row level security;
alter table public.fact_complaint_events enable row level security;
alter table public.fact_complaint_upvotes enable row level security;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.dim_user
    where user_key = (select auth.uid()) and role in ('officer', 'admin')
  );
$$;

-- Public read access on conformed dimensions
create policy "Read dim_date" on public.dim_date for select using (true);
create policy "Read dim_location" on public.dim_location for select using (true);
create policy "Read dim_department" on public.dim_department for select using (true);
create policy "Read dim_category" on public.dim_category for select using (true);
create policy "Read dim_status" on public.dim_status for select using (true);

create policy "Staff manage dim_location" on public.dim_location
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Private dim_user (prevents role escalation)
create policy "Read own dim_user" on public.dim_user
  for select to authenticated using ((select auth.uid()) = user_key or public.is_staff());
create policy "Update own dim_user" on public.dim_user
  for update to authenticated
  using ((select auth.uid()) = user_key)
  with check (
    (select auth.uid()) = user_key
    and role = (select role from public.dim_user where user_key = (select auth.uid()))
  );

-- Public read facts (reporter PII stays in private dim_user)
create policy "Read fact_complaints" on public.fact_complaints for select using (true);
create policy "Insert own fact_complaints" on public.fact_complaints
  for insert to authenticated with check ((select auth.uid()) = reporter_user_key);
create policy "Staff update fact_complaints" on public.fact_complaints
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Read fact_events" on public.fact_complaint_events for select using (true);
create policy "Insert fact_events" on public.fact_complaint_events
  for insert to authenticated with check ((select auth.uid()) = actor_user_key or public.is_staff());

create policy "Read fact_upvotes" on public.fact_complaint_upvotes for select using (true);
create policy "Insert own fact_upvote" on public.fact_complaint_upvotes
  for insert to authenticated with check ((select auth.uid()) = user_key);
create policy "Delete own fact_upvote" on public.fact_complaint_upvotes
  for delete to authenticated using ((select auth.uid()) = user_key);

-- Storage bucket for complaint photos
insert into storage.buckets (id, name, public)
values ('ticket-photos', 'ticket-photos', true)
on conflict (id) do nothing;

create policy "Public view ticket photos" on storage.objects
  for select using (bucket_id = 'ticket-photos');
create policy "Auth upload ticket photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'ticket-photos');

-- Restrict direct RPC execution of internal SECURITY DEFINER functions
revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;
revoke execute on function public.sync_fact_event_count() from public, anon, authenticated;
revoke execute on function public.sync_fact_upvote_count() from public, anon, authenticated;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

-- =====================================================================
-- PART 5: REFERENCE DIMENSION SEEDS
-- =====================================================================

insert into public.dim_status (status_key, display_label, stage_order, is_terminal) values
  ('submitted', 'Submitted', 1, false),
  ('acknowledged', 'Acknowledged', 2, false),
  ('in_progress', 'In Progress', 3, false),
  ('resolved', 'Resolved', 4, true)
on conflict (status_key) do nothing;

insert into public.dim_department (department_key, department_name) values
  ('roads', 'Roads & Engineering'),
  ('sanitation', 'Solid Waste Management'),
  ('electrical', 'Electrical Dept'),
  ('enforcement', 'Health & Enforcement'),
  ('water', 'Water Board'),
  ('drainage', 'Stormwater & Drainage'),
  ('parks', 'Parks & Horticulture'),
  ('general', 'General Grievance Cell')
on conflict (department_key) do nothing;

insert into public.dim_category (category_key, category_name, short_name, default_department_key, sla_hours, sub_issues) values
  ('roads', 'Roads & Potholes', 'Roads', 'roads', 72, array['Deep pothole', 'Broken footpath', 'Damaged speed breaker', 'Road cave-in']),
  ('garbage', 'Garbage & Sanitation', 'Garbage', 'sanitation', 24, array['Uncollected waste', 'Overflowing bin', 'Illegal dumping', 'Dead animal removal']),
  ('electrical', 'Electrical & Streetlights', 'Electrical', 'electrical', 48, array['Streetlight out', 'Exposed wire', 'Sparking pole', 'Low-hanging cable']),
  ('nuisance', 'Public Nuisance', 'Nuisance', 'enforcement', 36, array['Noise violation', 'Illegal encroachment', 'Open waste burning', 'Stray menace']),
  ('water', 'Water Supply', 'Water', 'water', 24, array['Pipe burst / leak', 'No water supply', 'Contaminated water', 'Low pressure']),
  ('drainage', 'Drainage & Sewage', 'Drainage', 'drainage', 48, array['Blocked storm drain', 'Sewage overflow', 'Missing manhole cover', 'Stagnant water']),
  ('parks', 'Parks & Public Spaces', 'Parks', 'parks', 96, array['Fallen tree branch', 'Broken bench / play item', 'Overgrown weeds', 'Damaged public toilet']),
  ('other', 'Other Civic Issues', 'Other', 'general', 72, array['Damaged signage', 'Construction debris', 'General request'])
on conflict (category_key) do nothing;
