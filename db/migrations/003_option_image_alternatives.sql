-- Add alternative image URLs for auto-fetched option images (reliability fallback).
begin;

alter table public.options
  add column if not exists media_alt_urls text;

-- Recreate create_poll to accept alternative image URLs (backwards-compatible default).
drop function if exists public.create_poll(text, text[], text[], text[], text[], text[]);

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

commit;