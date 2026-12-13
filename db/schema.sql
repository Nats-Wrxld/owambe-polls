-- Owambe Polls schema.
-- Run once in the Supabase SQL Editor (or with `psql`) on the group project.
-- The app uses the publishable key only, so every rule below must hold under RLS.

begin;

-- A readable, unguessable-ish share code. Avoids 0/O and 1/l look-alikes.
create or replace function public.generate_poll_code()
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  alphabet constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
  candidate text;
  i integer;
begin
  loop
    candidate := '';
    for i in 1..6 loop
      candidate := candidate || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
    end loop;
    exit when not exists (select 1 from public.polls where code = candidate);
  end loop;
  return candidate;
end;
$$;

create table public.polls (
  id         bigint generated always as identity primary key,
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code       text not null unique default public.generate_poll_code(),
  question   text not null,
  is_open    boolean not null default true,
  created_at timestamptz not null default now(),
  constraint polls_question_length check (char_length(btrim(question)) between 1 and 120)
);

create index polls_owner_created_idx on public.polls (owner_id, created_at desc);

create table public.options (
  id            bigint generated always as identity primary key,
  poll_id       bigint not null references public.polls (id) on delete cascade,
  label         text not null,
  position      smallint not null default 0,
  -- Optional premium media. Ordinary text-only polls leave these null.
  media_url     text,
  media_type    text,
  thumbnail_url text,
  media_credit  text,
  media_provider text,
  media_alt_urls text,
  constraint options_label_length check (char_length(btrim(label)) between 1 and 60),
  constraint options_media_type check (media_type is null or media_type in ('video', 'image')),
  -- Lets votes prove the option belongs to the same poll (composite FK below).
  constraint options_id_poll_unique unique (id, poll_id)
);

create index options_poll_id_idx on public.options (poll_id);
-- Duplicate labels are rejected by the database too, without case.
create unique index options_poll_label_unique_idx on public.options (poll_id, lower(label));

create table public.votes (
  id         bigint generated always as identity primary key,
  poll_id    bigint not null references public.polls (id) on delete cascade,
  option_id  bigint not null,
  -- A random per-browser token, never a person's identity.
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  -- One vote per browser per poll, enforced by the database.
  constraint votes_one_per_poll unique (poll_id, voter_id),
  -- The database refuses an option from a different poll.
  constraint votes_option_in_poll foreign key (option_id, poll_id)
    references public.options (id, poll_id) on delete cascade
);

create index votes_option_id_idx on public.votes (option_id);

-- Results. A LEFT JOIN keeps options with zero votes visible.
create or replace view public.poll_results
with (security_invoker = true)
as
select
  o.poll_id,
  o.id as option_id,
  o.label,
  o.position,
  count(v.id)::integer as votes
from public.options o
left join public.votes v
  on v.option_id = o.id
  and v.poll_id = o.poll_id
group by o.poll_id, o.id, o.label, o.position;

-- RLS is on for every table.
alter table public.polls enable row level security;
alter table public.options enable row level security;
alter table public.votes enable row level security;

-- Privileges. Guests use the anon role; hosts use authenticated.
grant select on public.polls to anon, authenticated;
grant insert, update, delete on public.polls to authenticated;

grant select on public.options to anon, authenticated;
grant insert on public.options to authenticated;

grant select, insert on public.votes to anon, authenticated;
grant select on public.poll_results to anon, authenticated;

-- Polls: everyone reads, hosts create and manage only their own.
create policy "Polls are public to read"
on public.polls for select to anon, authenticated
using (true);

create policy "Hosts create their own polls"
on public.polls for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "Hosts update their own polls"
on public.polls for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Hosts delete their own polls"
on public.polls for delete to authenticated
using (owner_id = (select auth.uid()));

-- Options: everyone reads, hosts add options only to their own polls.
create policy "Options are public to read"
on public.options for select to anon, authenticated
using (true);

create policy "Hosts add options to their own polls"
on public.options for insert to authenticated
with check (
  exists (
    select 1
    from public.polls p
    where p.id = poll_id
      and p.owner_id = (select auth.uid())
  )
);

-- Votes: everyone reads anonymous counts, anyone may vote while the poll is open.
-- The insert policy is the database-level "closed means closed" rule.
create policy "Votes are public to read"
on public.votes for select to anon, authenticated
using (true);

create policy "Anyone can vote while the poll is open"
on public.votes for insert to anon, authenticated
with check (
  exists (
    select 1
    from public.polls p
    where p.id = poll_id
      and p.is_open
  )
);

-- Atomic poll + options creation. The app validates first; this keeps a failed
-- options insert from leaving a half-made poll behind.
create or replace function public.create_poll(
  p_question text,
  p_options text[],
  p_media_urls text[] default null,
  p_media_types text[] default null,
  p_media_credits text[] default null,
  p_media_providers text[] default null,
  p_media_alt_urls text[] default null
)
returns table (id bigint, code text)
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_poll public.polls;
  option_count integer := coalesce(array_length(p_options, 1), 0);
  i integer;
  media_url text;
begin
  if option_count < 2 then
    raise exception 'A poll needs at least two options.';
  end if;
  if option_count > 6 then
    raise exception 'A poll can have at most six options.';
  end if;

  insert into public.polls (question)
  values (btrim(p_question))
  returning * into new_poll;

  for i in 1..option_count loop
    media_url := nullif(btrim(coalesce(p_media_urls[i], '')), '');

    insert into public.options (poll_id, label, position, media_url, media_type, media_credit, media_provider, media_alt_urls)
    values (
      new_poll.id,
      btrim(p_options[i]),
      i - 1,
      media_url,
      case when media_url is null then null else coalesce(p_media_types[i], 'image') end,
      nullif(btrim(coalesce(p_media_credits[i], '')), ''),
      nullif(btrim(coalesce(p_media_providers[i], '')), ''),
      nullif(btrim(coalesce(p_media_alt_urls[i], '')), '')
    );
  end loop;

  return query select new_poll.id, new_poll.code;
end;
$$;

revoke all on function public.create_poll(text, text[], text[], text[], text[], text[], text[]) from public, anon;
grant execute on function public.create_poll(text, text[], text[], text[], text[], text[], text[]) to authenticated;

-- Live results: stream new votes to guests and the presentation screen.
do $$
begin
  alter publication supabase_realtime add table public.votes;
exception
  when duplicate_object then null;
end;
$$;

commit;
