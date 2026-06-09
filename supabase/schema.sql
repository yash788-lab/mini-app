create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  description text default '' check (char_length(description) <= 80),
  is_public boolean not null default false,
  join_code text unique check (join_code is null or join_code ~ '^[A-Z2-9]{6}$'),
  max_members integer not null default 8 check (max_members between 2 and 16),
  created_by text not null,
  created_at timestamptz not null default now(),
  is_active boolean not null default true,
  constraint rooms_public_without_code check (
    (is_public = true and join_code is null)
    or (is_public = false and join_code is not null)
  )
);

create table if not exists public.room_presence (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id text not null,
  username text,
  display_name text,
  photo_url text,
  last_heartbeat timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create index if not exists rooms_public_active_idx
  on public.rooms (is_public, is_active, created_at);

create index if not exists rooms_join_code_idx
  on public.rooms (join_code)
  where join_code is not null and is_active = true;

create index if not exists room_presence_room_heartbeat_idx
  on public.room_presence (room_id, last_heartbeat desc);

drop view if exists public.rooms_with_counts;

create view public.rooms_with_counts
with (security_invoker = true) as
select
  r.*,
  count(p.user_id)::integer as online_count
from public.rooms r
left join public.room_presence p
  on p.room_id = r.id
  and p.last_heartbeat > now() - interval '30 seconds'
where r.is_active = true
group by r.id;

drop function if exists public.cleanup_stale_presence();

create function public.cleanup_stale_presence()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.room_presence
  where last_heartbeat <= now() - interval '2 minutes';

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

alter table public.rooms enable row level security;
alter table public.room_presence enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.rooms to anon, authenticated;
grant select, insert, update, delete on public.room_presence to anon, authenticated;
grant select on public.rooms_with_counts to anon, authenticated;
grant execute on function public.cleanup_stale_presence() to anon, authenticated;

drop policy if exists "Rooms are readable by mini app users" on public.rooms;
create policy "Rooms are readable by mini app users"
on public.rooms for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Mini app users can create rooms" on public.rooms;
create policy "Mini app users can create rooms"
on public.rooms for insert
to anon, authenticated
with check (created_by is not null and is_active = true);

drop policy if exists "Mini app users can update own rooms" on public.rooms;
create policy "Mini app users can update own rooms"
on public.rooms for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Presence is readable by mini app users" on public.room_presence;
create policy "Presence is readable by mini app users"
on public.room_presence for select
to anon, authenticated
using (true);

drop policy if exists "Mini app users can join rooms" on public.room_presence;
create policy "Mini app users can join rooms"
on public.room_presence for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.rooms r
    where r.id = room_id
      and r.is_active = true
  )
);

drop policy if exists "Mini app users can refresh presence" on public.room_presence;
create policy "Mini app users can refresh presence"
on public.room_presence for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Mini app users can leave rooms" on public.room_presence;
create policy "Mini app users can leave rooms"
on public.room_presence for delete
to anon, authenticated
using (true);

insert into public.rooms (
  id,
  name,
  description,
  is_public,
  join_code,
  max_members,
  created_by,
  is_active
) values (
  'a0000000-0000-0000-0000-000000000001',
  'Study Hall',
  'Always-open public focus room',
  true,
  null,
  16,
  'system',
  true
) on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  is_public = excluded.is_public,
  join_code = excluded.join_code,
  max_members = excluded.max_members,
  is_active = excluded.is_active;
