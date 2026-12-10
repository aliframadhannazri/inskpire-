-- Reader ratings for the online magazine stories (Read tab).
-- Readers do not need to sign in. Each device (or signed-in reader) has one rating per story,
-- and can change it. Comments are private: only admins can read rows. Everyone else only sees
-- the averages, through story_rating_summary().

create table if not exists public.story_ratings (
  id uuid primary key default gen_random_uuid(),
  story_id text not null,
  device_id text not null,
  user_id uuid references auth.users (id) on delete set null,
  stars smallint not null check (stars between 1 and 5),
  verdict text check (verdict in ('mistik', 'logik')),
  tags text[] not null default '{}',
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (story_id, device_id)
);

alter table public.story_ratings enable row level security;

create policy "ratings admin read" on public.story_ratings for select using (public.is_admin());

-- No direct inserts/updates from the app: everything goes through rate_story().
revoke all on public.story_ratings from anon, authenticated;
grant select on public.story_ratings to authenticated; -- RLS above limits this to admins
grant all on public.story_ratings to service_role;

create or replace function public.rate_story(
  p_story_id text,
  p_device_id text,
  p_stars int,
  p_verdict text default null,
  p_tags text[] default '{}',
  p_comment text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_stars < 1 or p_stars > 5 then raise exception 'Stars must be 1 to 5'; end if;
  if char_length(coalesce(p_device_id, '')) < 8 or char_length(p_device_id) > 64 then raise exception 'Bad device id'; end if;
  if char_length(p_story_id) > 120 then raise exception 'Bad story id'; end if;
  if coalesce(array_length(p_tags, 1), 0) > 8 then raise exception 'Too many tags'; end if;

  insert into public.story_ratings (story_id, device_id, user_id, stars, verdict, tags, comment)
  values (p_story_id, p_device_id, auth.uid(), p_stars, nullif(p_verdict, ''), coalesce(p_tags, '{}'),
          nullif(left(trim(coalesce(p_comment, '')), 500), ''))
  on conflict (story_id, device_id) do update
    set stars = excluded.stars,
        verdict = excluded.verdict,
        tags = excluded.tags,
        comment = excluded.comment,
        user_id = coalesce(excluded.user_id, story_ratings.user_id),
        updated_at = now();
end;
$$;

-- Public averages per story (no comments, no ids).
create or replace function public.story_rating_summary()
returns table (story_id text, avg_stars numeric, votes bigint, logik bigint, mistik bigint, tags jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select r.story_id,
         round(avg(r.stars)::numeric, 2),
         count(*),
         count(*) filter (where r.verdict = 'logik'),
         count(*) filter (where r.verdict = 'mistik'),
         coalesce((select jsonb_object_agg(t.tag, t.n)
                     from (select unnest(r2.tags) as tag, count(*) as n
                             from public.story_ratings r2
                            where r2.story_id = r.story_id
                            group by 1) t), '{}'::jsonb)
    from public.story_ratings r
   group by r.story_id;
$$;

revoke all on function public.rate_story(text, text, int, text, text[], text) from public;
revoke all on function public.story_rating_summary() from public;
grant execute on function public.rate_story(text, text, int, text, text[], text) to anon, authenticated;
grant execute on function public.story_rating_summary() to anon, authenticated;
