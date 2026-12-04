-- The published Cities of a Friend. Every object created here is prefixed `urb_`.

create function public.urb_friend_showcases(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_user uuid := public.urb_social_member();
begin
  if not exists (
    select 1 from public.urb_friendships f
    where f.state = 'accepted' and f.user_low = least(p_user, v_user) and f.user_high = greatest(p_user, v_user)
  ) then
    raise exception 'urb_not_friends' using errcode = 'P0001';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'cityId', s.city_id, 'cityName', s.city_name, 'citizens', s.ranking_citizens, 'publishedAt', s.updated_at
    ) order by s.ranking_citizens desc, s.created_at, s.city_id)
    from public.urb_showcase s
    where s.user_id = p_user
      and not exists (select 1 from public.urb_hall_of_fame_opt_outs o where o.user_id = s.user_id and o.city_id = s.city_id)
  ), '[]'::jsonb);
end;
$$;

revoke execute on function public.urb_friend_showcases(uuid) from public, anon;
grant execute on function public.urb_friend_showcases(uuid) to authenticated;
