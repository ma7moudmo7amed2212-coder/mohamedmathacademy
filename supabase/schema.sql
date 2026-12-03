-- Mohamed Abdelhakam Math Academy: Supabase schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  grade text,
  role text not null default 'student' check (role in ('owner','student','parent')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, role) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'student') on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text not null,
  day_of_week text not null,
  start_time time not null,
  end_time time not null,
  capacity integer not null check (capacity > 0),
  price numeric(10,2) not null default 0 check (price >= 0),
  location text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.student_intake (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  grade text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete set null,
  student_name text not null,
  phone text not null,
  grade text not null,
  group_id uuid references public.groups(id) on delete set null,
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending','reviewing','approved','rejected','alternative')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete set null,
  amount numeric(10,2) not null check (amount >= 0),
  payment_date date not null default current_date,
  method text not null default 'cash',
  status text not null default 'paid' check (status in ('paid','pending','refunded')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.student_intake enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

-- Role helper: checks the caller's own profile without recursive RLS.
create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'owner' and is_active = true);
$$;

-- Profiles: users can read their own profile; owner can manage all profiles.
drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_owner());
drop policy if exists "owner manages profiles" on public.profiles;
create policy "owner manages profiles" on public.profiles for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Public schedule can be viewed; owner controls it.
drop policy if exists "public read active groups" on public.groups;
create policy "public read active groups" on public.groups for select to anon, authenticated using (is_active = true or public.is_owner());
drop policy if exists "owner manages groups" on public.groups;
create policy "owner manages groups" on public.groups for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Public booking requests are intentionally limited to insert only. Owner can review.
drop policy if exists "public submit booking" on public.bookings;
create policy "public submit booking" on public.bookings for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "owner manages bookings" on public.bookings;
create policy "owner manages bookings" on public.bookings for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Intake is owner-only (public form currently routes through this owner-only endpoint).
drop policy if exists "owner manages intake" on public.student_intake;
create policy "owner manages intake" on public.student_intake for all to authenticated using (public.is_owner()) with check (public.is_owner());

drop policy if exists "owner manages payments" on public.payments;
create policy "owner manages payments" on public.payments for all to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owner reads audit logs" on public.audit_logs;
create policy "owner reads audit logs" on public.audit_logs for all to authenticated using (public.is_owner()) with check (public.is_owner());

create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists bookings_group_idx on public.bookings(group_id);
create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists payments_date_idx on public.payments(payment_date);
