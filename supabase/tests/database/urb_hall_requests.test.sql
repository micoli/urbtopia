begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Fixtures: a..f confirmed email accounts, x anonymous, 11..30 fillers for the Hall of fame and the caps
insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, is_anonymous, created_at, last_sign_in_at)
  select ('00000000-0000-0000-0100-00000000000' || s)::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', s || '@hall.example.com', now(), false, now(), now()
  from unnest(array['a', 'b', 'c', 'd', 'e', 'f']) s;
insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, is_anonymous, created_at, last_sign_in_at) values
  ('00000000-0000-0000-0100-000000000999', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', null, null, true, now(), now());
insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, is_anonymous, created_at, last_sign_in_at)
  select ('00000000-0000-0000-0100-' || lpad(n::text, 12, '0'))::uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', n || '@fill.example.com', now(), false, now(), now()
  from generate_series(100, 149) n;

create function pg_temp.id(p_user text) returns uuid language sql as $$
  select ('00000000-0000-0000-0100-' || lpad(p_user, 12, '0'))::uuid;
$$;

create function pg_temp.act_as(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.id(p_user), 'role', 'authenticated')::text, true);
$$;

create function pg_temp.outgoing() returns integer language sql as $$
  select jsonb_array_length(public.urb_list_social() -> 'outgoing');
$$;

create function pg_temp.entry(p_user text) returns jsonb language sql as $$
  select e from jsonb_array_elements(public.urb_hall_of_fame()) e where e ->> 'userId' = pg_temp.id(p_user)::text;
$$;

delete from public.urb_showcase;
insert into public.urb_profiles (user_id, handle)
  select pg_temp.id(s), 'Hall_' || s from unnest(array['a', 'b', 'c', 'd', 'e']) s;
insert into public.urb_profiles (user_id, handle)
  select pg_temp.id(n::text), 'Fill_' || n from generate_series(100, 149) n;

-- b, c and d are ranked; e is eleventh behind them and the fillers 100..106
create function pg_temp.show(p_user text, p_citizens integer) returns void language sql as $$
  insert into public.urb_showcase (user_id, city_id, city_name, envelope, format_version, citizens, ranking_citizens)
    values (pg_temp.id(p_user), '00000000-0000-0000-0000-000000000001', 'Town', '{"state":{}}'::jsonb, 16, p_citizens, p_citizens);
$$;
select pg_temp.show(s, 1000) from unnest(array['b', 'c', 'd']) s;
select pg_temp.show(n::text, 900) from generate_series(100, 106) n;
select pg_temp.show('e', 10);

set local role authenticated;
select pg_temp.act_as('00000000000a');

-- The setting
select is(public.urb_list_social() ->> 'acceptsHallRequests', 'true', 'requests from the Hall of fame are accepted by default');
select pg_temp.act_as('00000000000c');
select public.urb_set_accepts_hall_requests(false);
select is(public.urb_list_social() ->> 'acceptsHallRequests', 'false', 'the setting can be turned off');
select is(public.urb_list_social() ->> 'findable', 'true', 'turning it off leaves email search alone');
select pg_temp.act_as('00000000000d');
select public.urb_set_findable(false);
select is(public.urb_list_social() ->> 'acceptsHallRequests', 'true', 'hiding from email search leaves the setting alone');

-- The ranking says who accepts
select pg_temp.act_as('00000000000a');
select is(pg_temp.entry('b') ->> 'acceptsRequests', 'true', 'an entry says its owner accepts requests');
select is(pg_temp.entry('c') ->> 'acceptsRequests', 'false', 'an entry says its owner refuses requests');
select is(pg_temp.entry('e'), null, 'the eleventh City is not in the ranking');

-- Who can be reached
select lives_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('c')) $$, 'a request to a refusing account succeeds silently');
select lives_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('e')) $$, 'a request to an unranked account succeeds silently');
select lives_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('f')) $$, 'a request to an account without Handle succeeds silently');
select lives_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('a')) $$, 'a request to oneself succeeds silently');
select is(pg_temp.outgoing(), 0, 'none of them opens a request');
select public.urb_send_friend_request_from_hall(pg_temp.id('d'));
select is(public.urb_list_social() -> 'outgoing' -> 0 ->> 'handle', 'Hall_d', 'a ranked account is reached even when hidden from email search');
select public.urb_send_friend_request_from_hall(pg_temp.id('d'));
select is(pg_temp.outgoing(), 1, 'asking twice keeps one request');
select pg_temp.act_as('00000000000d');
select is(public.urb_list_social() -> 'incoming' -> 0 ->> 'handle', 'Hall_a', 'the recipient sees the request');

-- Crossing requests, Friends and Blocks behave as by email
reset role;
select pg_temp.show('a', 2000);
set local role authenticated;
select pg_temp.act_as('00000000000d');
select public.urb_send_friend_request_from_hall(pg_temp.id('a'));
select is(jsonb_array_length(public.urb_list_social() -> 'friends'), 1, 'a crossing request is accepted at once');
select public.urb_send_friend_request_from_hall(pg_temp.id('a'));
select is(pg_temp.outgoing(), 0, 'a Friend gets no new request');
select pg_temp.act_as('00000000000b');
select public.urb_block_user(pg_temp.id('a'));
select pg_temp.act_as('00000000000a');
select lives_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('b')) $$, 'a request to an account that blocked the sender succeeds silently');
select is(pg_temp.outgoing(), 0, 'a Block opens no request');

-- The sender needs an email and a Handle
select pg_temp.act_as('000000000999');
select throws_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('d')) $$, 'urb_email_required', 'an anonymous account cannot send a request');
select pg_temp.act_as('00000000000f');
select throws_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('d')) $$, 'urb_handle_required', 'an account without Handle cannot send a request');

-- Caps
reset role;
insert into public.urb_friendships (user_low, user_high, state, actor_id)
  select pg_temp.id('e'), pg_temp.id(n::text), 'pending', pg_temp.id('e') from generate_series(100, 119) n;
set local role authenticated;
select pg_temp.act_as('00000000000e');
select throws_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('d')) $$, 'urb_cap_outgoing', 'at most 20 outgoing requests');
reset role;
update public.urb_friendships set state = 'accepted' where actor_id = pg_temp.id('e');
insert into public.urb_friendships (user_low, user_high, state, actor_id)
  select pg_temp.id('e'), pg_temp.id(n::text), 'accepted', pg_temp.id('e') from generate_series(120, 149) n;
set local role authenticated;
select pg_temp.act_as('00000000000e');
select throws_ok($$ select public.urb_send_friend_request_from_hall(pg_temp.id('d')) $$, 'urb_cap_friends', 'at most 50 Friends');
select is(pg_temp.outgoing(), 0, 'a refused request leaves nothing behind');

select * from finish();
rollback;
