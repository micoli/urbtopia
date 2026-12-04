begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

-- Fixtures: a and b are Friends, c is a stranger, d only has a pending request from a
insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, is_anonymous, created_at, last_sign_in_at)
  select ('00000000-0000-0000-0101-00000000000' || s)::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', s || '@cities.example.com', now(), false, now(), now()
  from unnest(array['a', 'b', 'c', 'd']) s;

create function pg_temp.id(p_user text) returns uuid language sql as $$
  select ('00000000-0000-0000-0101-00000000000' || p_user)::uuid;
$$;

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.id(p_user), 'role', 'authenticated')::text, true);
$$;

insert into public.urb_profiles (user_id, handle) select pg_temp.id(s), 'City_' || s from unnest(array['a', 'b', 'c', 'd']) s;
insert into public.urb_friendships (user_low, user_high, state, actor_id) values
  (pg_temp.id('a'), pg_temp.id('b'), 'accepted', pg_temp.id('a')),
  (pg_temp.id('a'), pg_temp.id('d'), 'pending', pg_temp.id('a'));
insert into public.urb_showcase (user_id, city_id, city_name, envelope, format_version, citizens, ranking_citizens) values
  (pg_temp.id('b'), '00000000-0000-0000-0000-000000000001', 'Small Town', '{"state":{}}'::jsonb, 16, 20, 20),
  (pg_temp.id('b'), '00000000-0000-0000-0000-000000000002', 'Big Town', '{"state":{}}'::jsonb, 16, 90000, 500),
  (pg_temp.id('b'), '00000000-0000-0000-0000-000000000003', 'Hidden Town', '{"state":{}}'::jsonb, 16, 900, 400);
insert into public.urb_hall_of_fame_opt_outs (user_id, city_id) values (pg_temp.id('b'), '00000000-0000-0000-0000-000000000003');

set local role authenticated;
select pg_temp.act_as('a');
select is(
  (select jsonb_agg(c ->> 'cityName') from jsonb_array_elements(public.urb_friend_showcases(pg_temp.id('b'))) c),
  '["Big Town", "Small Town"]'::jsonb,
  'a Friend sees the published Cities, biggest first, without the opted-out one'
);
select is(public.urb_friend_showcases(pg_temp.id('b')) -> 0 ->> 'citizens', '90000', 'the Citizens count is the one of the copy, not the ranking value');
select ok(public.urb_friend_showcases(pg_temp.id('b')) -> 0 ? 'publishedAt', 'a line carries the date of the copy');
select ok(not (public.urb_friend_showcases(pg_temp.id('b')) -> 0 ? 'envelope'), 'the list carries no city');
select pg_temp.act_as('b');
select is(public.urb_friend_showcases(pg_temp.id('a')), '[]'::jsonb, 'a Friend without Showcase has an empty list');
select pg_temp.act_as('c');
select throws_ok($$ select public.urb_friend_showcases(pg_temp.id('b')) $$, 'urb_not_friends', 'a stranger cannot list');
select pg_temp.act_as('d');
select throws_ok($$ select public.urb_friend_showcases(pg_temp.id('a')) $$, 'urb_not_friends', 'a pending request is not enough');
select pg_temp.act_as('b');
select public.urb_block_user(pg_temp.id('a'));
select pg_temp.act_as('a');
select throws_ok($$ select public.urb_friend_showcases(pg_temp.id('b')) $$, 'urb_not_friends', 'a blocked account cannot list');
reset role;
set local role anon;
select throws_ok($$ select public.urb_friend_showcases('00000000-0000-0000-0101-00000000000b') $$, '42501', null, 'an unauthenticated caller cannot list');

select * from finish();
rollback;
