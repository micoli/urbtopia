-- A Friend request can come from the Hall of fame (ADR 0100). Every object created here is prefixed `urb_`.

alter table public.urb_profiles add column accepts_hall_requests boolean not null default true;

create function public.urb_set_accepts_hall_requests(p_accepts boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := public.urb_social_member();
begin
  update public.urb_profiles
    set accepts_hall_requests = p_accepts, social_revision = social_revision + 1
    where user_id = v_user;
end;
$$;

-- The Hall of fame as p_viewer sees it, shared by the ranking and by the requests sent from it.
create function public.urb_hall_of_fame_ranking(p_viewer uuid)
returns table (user_id uuid, city_id uuid, city_name text, handle text, avatar text, accepts_requests boolean, citizens integer, place bigint)
language sql
security definer
set search_path = ''
stable
as $$
  select s.user_id, s.city_id, s.city_name, p.handle, p.avatar, p.accepts_hall_requests, s.ranking_citizens,
         row_number() over (order by s.ranking_citizens desc, s.created_at, s.user_id, s.city_id) as place
  from public.urb_showcase s
  join public.urb_profiles p on p.user_id = s.user_id
  where s.user_id <> p_viewer
    and not exists (select 1 from public.urb_hall_of_fame_opt_outs o where o.user_id = s.user_id and o.city_id = s.city_id)
    and not exists (
      select 1 from public.urb_friendships f
      where f.state = 'blocked' and f.user_low = least(s.user_id, p_viewer) and f.user_high = greatest(s.user_id, p_viewer)
    )
  order by place
  limit 10;
$$;

create or replace function public.urb_hall_of_fame()
returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'urb_unauthenticated' using errcode = '28000';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'userId', r.user_id, 'cityId', r.city_id, 'cityName', r.city_name,
      'handle', r.handle, 'avatar', r.avatar, 'acceptsRequests', r.accepts_requests,
      'citizens', r.citizens, 'rank', r.place
    ) order by r.place)
    from public.urb_hall_of_fame_ranking(v_user) r
  ), '[]'::jsonb);
end;
$$;

-- Silently does nothing unless the target is in the caller's Hall of fame and accepts these requests.
create function public.urb_send_friend_request_from_hall(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := public.urb_social_member();
begin
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 2));

  if public.urb_friend_count(v_user) >= 50 then
    raise exception 'urb_cap_friends' using errcode = 'P0001';
  end if;
  if public.urb_outgoing_count(v_user) >= 20 then
    raise exception 'urb_cap_outgoing' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.urb_hall_of_fame_ranking(v_user) r where r.user_id = p_user and r.accepts_requests) then
    return;
  end if;

  perform public.urb_open_request(v_user, p_user);
end;
$$;

create or replace function public.urb_list_social(p_cursor bigint default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := public.urb_social_member();
  v_me public.urb_profiles;
  v_id uuid;
begin
  for v_id in
    select id from public.urb_trade_offers
    where v_user in (sender_id, recipient_id)
      and ((state = 'open' and expires_at <= now()) or (state = 'accepted' and lot_claimed_at is null and claim_deadline <= now()))
  loop
    perform public.urb_settle_offer(v_id);
  end loop;

  select * into v_me from public.urb_profiles where user_id = v_user;

  if p_cursor is not null and p_cursor = v_me.social_revision then
    return jsonb_build_object('revision', v_me.social_revision, 'changed', false);
  end if;

  return jsonb_build_object(
    'revision', v_me.social_revision,
    'changed', true,
    'handle', v_me.handle,
    'avatar', v_me.avatar,
    'findable', v_me.findable,
    'acceptsHallRequests', v_me.accepts_hall_requests,
    'handleChangedAt', v_me.handle_changed_at,
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object(
        'userId', o.user_id, 'handle', o.handle, 'avatar', o.avatar, 'since', f.updated_at,
        'unread', (select count(*) from public.urb_messages m where m.recipient_id = v_user and m.sender_id = o.user_id and m.read_at is null),
        'lastMessageAt', (select max(m.created_at) from public.urb_messages m
                          where (m.sender_id = v_user and m.recipient_id = o.user_id) or (m.sender_id = o.user_id and m.recipient_id = v_user)),
        'medals', coalesce((
          select jsonb_agg(jsonb_build_object('medalCode', l.medal_code, 'nameFr', l.name_fr, 'nameEn', l.name_en, 'earnedAt', l.earned_at) order by l.earned_at)
          from (select m.medal_code, m.name_fr, m.name_en, m.earned_at from public.urb_medals m where m.user_id = o.user_id order by m.earned_at desc limit 20) l
        ), '[]'::jsonb)
      ) order by lower(o.handle))
      from public.urb_friendships f
      join public.urb_profiles o on o.user_id = case when f.user_low = v_user then f.user_high else f.user_low end
      where f.state = 'accepted' and v_user in (f.user_low, f.user_high)
    ), '[]'::jsonb),
    'incoming', coalesce((
      select jsonb_agg(jsonb_build_object('userId', o.user_id, 'handle', o.handle, 'avatar', o.avatar, 'at', f.created_at) order by f.created_at)
      from public.urb_friendships f
      join public.urb_profiles o on o.user_id = f.actor_id
      where f.state = 'pending' and f.actor_id <> v_user and v_user in (f.user_low, f.user_high)
    ), '[]'::jsonb),
    'outgoing', coalesce((
      select jsonb_agg(jsonb_build_object(
        'userId', o.user_id, 'handle', o.handle, 'avatar', o.avatar, 'at', f.created_at) order by f.created_at)
      from public.urb_friendships f
      join public.urb_profiles o on o.user_id = case when f.user_low = v_user then f.user_high else f.user_low end
      where f.state = 'pending' and f.actor_id = v_user
    ), '[]'::jsonb),
    'blocked', coalesce((
      select jsonb_agg(jsonb_build_object('userId', o.user_id, 'handle', o.handle) order by lower(o.handle))
      from public.urb_friendships f
      join public.urb_profiles o on o.user_id = case when f.user_low = v_user then f.user_high else f.user_low end
      where f.state = 'blocked' and f.actor_id = v_user
    ), '[]'::jsonb),
    'offers', public.urb_offers_json(v_user)
  );
end;
$$;


revoke execute on function public.urb_list_social(bigint) from public, anon;
revoke execute on function public.urb_hall_of_fame_ranking(uuid) from public, anon, authenticated;
revoke execute on function public.urb_set_accepts_hall_requests(boolean) from public, anon;
revoke execute on function public.urb_send_friend_request_from_hall(uuid) from public, anon;
grant execute on function public.urb_set_accepts_hall_requests(boolean) to authenticated;
grant execute on function public.urb_send_friend_request_from_hall(uuid) to authenticated;
