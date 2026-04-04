-- ScoreWiki full schema
-- Supabase SQL Editor에 그대로 실행하세요.

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  role text not null default 'user' check (role in ('user', 'sub_admin', 'admin')),
  points integer not null default 0,
  total_likes integer not null default 0,
  is_pioneer boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wiki_posts (
  id bigint generated always as identity primary key,
  school_name text not null,
  board text not null default '입시' check (board in ('입시', '자유')),
  category text not null check (category in ('면접','내신','팁','잡담','합격후기','학교자랑','오늘의질문')),
  content text not null,
  likes_count integer not null default 0,
  upvotes_count integer not null default 0,
  downvotes_count integer not null default 0,
  score integer not null default 0,
  author_id uuid references profiles(id) on delete set null,
  author_nickname text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists point_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  amount integer not null,
  type text not null check (type in ('charge', 'spend', 'bonus', 'reward', 'refund')),
  description text not null,
  reference_type text,
  reference_id text,
  created_at timestamptz not null default now()
);

create table if not exists point_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  user_nickname text not null,
  amount integer not null,
  points integer not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists daily_attendance (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  attended_date date not null,
  streak integer not null default 1,
  reward_points integer not null default 10,
  created_at timestamptz not null default now(),
  unique (user_id, attended_date)
);

create table if not exists user_badges (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  badge_id text not null,
  equipped_slot integer check (equipped_slot in (1, 2)),
  purchased_at timestamptz not null default now(),
  unique (user_id, badge_id),
  unique (user_id, equipped_slot)
);

create table if not exists profile_customization (
  user_id uuid primary key references profiles(id) on delete cascade,
  name_color text not null default '#191f28',
  frame_style text not null default 'classic',
  frame_color text not null default '#ffffff',
  purchased_items text[] not null default '{}',
  bg_type text not null default 'gradient',
  bg_value text not null default '#d4e8f0',
  bg_object text not null default 'none',
  skin_color text not null default '#F5D5C0',
  face_shape text not null default 'oval',
  hair_style text not null default 'long',
  hair_color text not null default '#6B3A2A',
  hair_highlight text not null default '#C8935A',
  eye_style text not null default 'default',
  eye_color text not null default '#3D2B1F',
  eyeshadow_color text not null default '#C084A0',
  eyebrow_style text not null default 'default',
  mouth_style text not null default 'natural',
  lip_color text not null default '#D4617A',
  outfit_top text not null default 'off_shoulder',
  outfit_color text not null default '#1a1a1a',
  accessory text not null default 'necklace',
  accessory_color text not null default '#C0C0C0',
  blush_color text not null default '#F4A0B0',
  updated_at timestamptz not null default now()
);

create table if not exists challenge_rooms (
  id bigint generated always as identity primary key,
  host_user_id uuid references profiles(id) on delete set null,
  title text not null,
  description text not null default '',
  entry_fee integer not null check (entry_fee >= 0),
  max_participants integer not null check (max_participants > 1),
  current_participants integer not null default 0,
  status text not null default 'WAITING' check (status in ('WAITING', 'ACTIVE', 'COMPLETED')),
  prize_pool integer not null default 0,
  host_fee_rate numeric(5,2) not null default 0.15,
  created_at timestamptz not null default now()
);

create table if not exists challenge_participations (
  id bigint generated always as identity primary key,
  room_id bigint not null references challenge_rooms(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  paid_points integer not null default 0,
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create table if not exists store_products (
  id text primary key,
  category text not null check (category in ('identity', 'academic', 'community')),
  subtype text not null,
  title text not null,
  description text not null,
  price integer not null default 0,
  payload jsonb not null default '{}'::jsonb,
  is_limited boolean not null default false,
  stock integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists user_purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  product_id text not null references store_products(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists academic_contents (
  product_id text primary key references store_products(id) on delete cascade,
  content_type text not null check (content_type in ('report', 'template')),
  body text not null,
  download_label text
);

create table if not exists ai_interview_sessions (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  school_name text not null,
  self_intro text not null,
  strengths text not null default '',
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists market_notes (
  id bigint generated always as identity primary key,
  seller_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  school_name text not null,
  description text not null,
  preview text not null default '',
  price integer not null check (price > 0),
  file_url text,
  is_active boolean not null default true,
  purchase_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists market_note_purchases (
  id bigint generated always as identity primary key,
  note_id bigint not null references market_notes(id) on delete cascade,
  buyer_id uuid not null references profiles(id) on delete cascade,
  seller_id uuid not null references profiles(id) on delete cascade,
  price integer not null,
  seller_earnings integer not null,
  platform_fee integer not null,
  created_at timestamptz not null default now(),
  unique (note_id, buyer_id)
);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on profiles;
create trigger profiles_set_updated_at before update on profiles
for each row execute function set_updated_at();

drop trigger if exists wiki_posts_set_updated_at on wiki_posts;
create trigger wiki_posts_set_updated_at before update on wiki_posts
for each row execute function set_updated_at();

drop trigger if exists profile_customization_set_updated_at on profile_customization;
create trigger profile_customization_set_updated_at before update on profile_customization
for each row execute function set_updated_at();

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.profile_customization (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  update public.profiles
  set points = points + 100
  where id = new.id;

  insert into public.point_transactions (user_id, amount, type, description, reference_type, reference_id)
  values (new.id, 100, 'bonus', '신규 가입 보너스', 'signup', new.id::text);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure handle_new_user();

create or replace function grant_points(
  p_user_id uuid,
  p_amount integer,
  p_description text,
  p_reference_type text default null,
  p_reference_id text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'grant_points amount must be positive';
  end if;

  update profiles
  set points = points + p_amount
  where id = p_user_id
  returning points into v_balance;

  if v_balance is null then
    raise exception 'profile not found';
  end if;

  insert into point_transactions (user_id, amount, type, description, reference_type, reference_id)
  values (p_user_id, p_amount, case when p_reference_type in ('attendance', 'signup', 'challenge_reward') then 'bonus' else 'charge' end, p_description, p_reference_type, p_reference_id);

  return jsonb_build_object('success', true, 'balance', v_balance);
end;
$$;

create or replace function spend_points(
  p_user_id uuid,
  p_amount integer,
  p_description text,
  p_reference_type text default null,
  p_reference_id text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'spend_points amount must be positive';
  end if;

  update profiles
  set points = points - p_amount
  where id = p_user_id
    and points >= p_amount
  returning points into v_balance;

  if v_balance is null then
    return jsonb_build_object('success', false, 'message', '포인트가 부족해요.');
  end if;

  insert into point_transactions (user_id, amount, type, description, reference_type, reference_id)
  values (p_user_id, -p_amount, 'spend', p_description, p_reference_type, p_reference_id);

  return jsonb_build_object('success', true, 'balance', v_balance);
end;
$$;

create or replace function purchase_badge(
  p_user_id uuid,
  p_badge_id text,
  p_price integer
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_res jsonb;
begin
  if exists (select 1 from user_badges where user_id = p_user_id and badge_id = p_badge_id) then
    return jsonb_build_object('success', false, 'message', '이미 보유한 배지예요.');
  end if;

  v_res := spend_points(p_user_id, p_price, concat('배지 구매: ', p_badge_id), 'badge', p_badge_id);
  if not coalesce((v_res->>'success')::boolean, false) then
    return v_res || jsonb_build_object('message', '포인트가 부족해요.');
  end if;

  insert into user_badges (user_id, badge_id) values (p_user_id, p_badge_id);
  return jsonb_build_object('success', true, 'message', '배지를 구매했어요.');
end;
$$;

create or replace function equip_badge(
  p_user_id uuid,
  p_badge_id text,
  p_slot integer
)
returns jsonb
language plpgsql
security definer
as $$
begin
  if not exists (select 1 from user_badges where user_id = p_user_id and badge_id = p_badge_id) then
    return jsonb_build_object('success', false, 'message', '보유하지 않은 배지예요.');
  end if;

  if p_slot = 0 then
    update user_badges set equipped_slot = null where user_id = p_user_id and badge_id = p_badge_id;
    return jsonb_build_object('success', true, 'message', '배지를 해제했어요.');
  end if;

  update user_badges set equipped_slot = null where user_id = p_user_id and equipped_slot = p_slot;
  update user_badges set equipped_slot = p_slot where user_id = p_user_id and badge_id = p_badge_id;
  return jsonb_build_object('success', true, 'message', '배지를 장착했어요.');
end;
$$;

create or replace function purchase_avatar_item(
  p_user_id uuid,
  p_item_id text,
  p_price integer
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_items text[];
  v_res jsonb;
begin
  insert into profile_customization (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select purchased_items into v_items
  from profile_customization
  where user_id = p_user_id;

  if coalesce(v_items, '{}'::text[]) @> array[p_item_id] then
    return jsonb_build_object('success', false, 'message', '이미 구매한 아이템이에요.');
  end if;

  v_res := spend_points(p_user_id, p_price, concat('아바타 아이템 구매: ', p_item_id), 'avatar', p_item_id);
  if not coalesce((v_res->>'success')::boolean, false) then
    return jsonb_build_object('success', false, 'message', '포인트가 부족해요.');
  end if;

  update profile_customization
  set purchased_items = array_append(coalesce(purchased_items, '{}'::text[]), p_item_id)
  where user_id = p_user_id;

  return jsonb_build_object('success', true, 'message', '아이템을 구매했어요.');
end;
$$;

create or replace function save_avatar(
  p_user_id uuid,
  p_data jsonb
)
returns jsonb
language plpgsql
security definer
as $$
begin
  insert into profile_customization (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  update profile_customization
  set
    name_color = coalesce(p_data->>'name_color', name_color),
    frame_style = coalesce(p_data->>'frame_style', frame_style),
    frame_color = coalesce(p_data->>'frame_color', frame_color),
    bg_type = coalesce(p_data->>'bg_type', bg_type),
    bg_value = coalesce(p_data->>'bg_value', bg_value),
    bg_object = coalesce(p_data->>'bg_object', bg_object),
    skin_color = coalesce(p_data->>'skin_color', skin_color),
    face_shape = coalesce(p_data->>'face_shape', face_shape),
    hair_style = coalesce(p_data->>'hair_style', hair_style),
    hair_color = coalesce(p_data->>'hair_color', hair_color),
    hair_highlight = coalesce(p_data->>'hair_highlight', hair_highlight),
    eye_style = coalesce(p_data->>'eye_style', eye_style),
    eye_color = coalesce(p_data->>'eye_color', eye_color),
    eyeshadow_color = coalesce(p_data->>'eyeshadow_color', eyeshadow_color),
    eyebrow_style = coalesce(p_data->>'eyebrow_style', eyebrow_style),
    mouth_style = coalesce(p_data->>'mouth_style', mouth_style),
    lip_color = coalesce(p_data->>'lip_color', lip_color),
    outfit_top = coalesce(p_data->>'outfit_top', outfit_top),
    outfit_color = coalesce(p_data->>'outfit_color', outfit_color),
    accessory = coalesce(p_data->>'accessory', accessory),
    accessory_color = coalesce(p_data->>'accessory_color', accessory_color),
    blush_color = coalesce(p_data->>'blush_color', blush_color)
  where user_id = p_user_id;

  return jsonb_build_object('success', true);
end;
$$;

create or replace function check_attendance(
  p_user_id uuid
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_today date := timezone('Asia/Seoul', now())::date;
  v_yesterday date := (timezone('Asia/Seoul', now())::date - interval '1 day')::date;
  v_prev_streak integer := 0;
  v_new_streak integer := 1;
  v_reward integer := 10;
begin
  if exists (
    select 1 from daily_attendance
    where user_id = p_user_id and attended_date = v_today
  ) then
    return jsonb_build_object('success', false, 'message', '오늘은 이미 출석했어요.');
  end if;

  select streak into v_prev_streak
  from daily_attendance
  where user_id = p_user_id and attended_date = v_yesterday
  order by id desc
  limit 1;

  if coalesce(v_prev_streak, 0) > 0 then
    v_new_streak := v_prev_streak + 1;
  end if;

  if mod(v_new_streak, 7) = 0 then
    v_reward := 50;
  end if;

  insert into daily_attendance (user_id, attended_date, streak, reward_points)
  values (p_user_id, v_today, v_new_streak, v_reward);

  perform grant_points(p_user_id, v_reward, concat('출석 보상 ', v_new_streak, '일차'), 'attendance', v_today::text);

  return jsonb_build_object('success', true, 'message', concat('출석 완료! ', v_reward, 'P를 받았어요.'));
end;
$$;

create or replace function get_school_ranking()
returns table (school_name text, post_count bigint)
language sql
stable
as $$
  select school_name, count(*) as post_count
  from wiki_posts
  group by school_name
  order by post_count desc, school_name asc
  limit 10
$$;

create or replace function join_challenge_room(
  p_user_id uuid,
  p_room_id bigint
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_room challenge_rooms%rowtype;
  v_res jsonb;
  v_host_fee integer;
begin
  select * into v_room
  from challenge_rooms
  where id = p_room_id
  for update;

  if v_room.id is null then
    return jsonb_build_object('success', false, 'message', '챌린지 방을 찾을 수 없어요.');
  end if;

  if v_room.status <> 'WAITING' then
    return jsonb_build_object('success', false, 'message', '지금은 참가할 수 없어요.');
  end if;

  if exists (select 1 from challenge_participations where room_id = p_room_id and user_id = p_user_id) then
    return jsonb_build_object('success', false, 'message', '이미 참가했어요.');
  end if;

  if v_room.current_participants >= v_room.max_participants then
    return jsonb_build_object('success', false, 'message', '이미 마감된 방이에요.');
  end if;

  v_res := spend_points(p_user_id, v_room.entry_fee, concat('챌린지 참가: ', v_room.title), 'challenge', p_room_id::text);
  if not coalesce((v_res->>'success')::boolean, false) then
    return jsonb_build_object('success', false, 'message', '포인트가 부족해요.');
  end if;

  insert into challenge_participations (room_id, user_id, paid_points)
  values (p_room_id, p_user_id, v_room.entry_fee);

  v_host_fee := floor(v_room.entry_fee * coalesce(v_room.host_fee_rate, 0.15));

  update challenge_rooms
  set current_participants = current_participants + 1,
      prize_pool = prize_pool + greatest(v_room.entry_fee - v_host_fee, 0),
      status = case when current_participants + 1 >= max_participants then 'ACTIVE' else status end
  where id = p_room_id;

  if v_room.host_user_id is not null and v_host_fee > 0 then
    perform grant_points(v_room.host_user_id, v_host_fee, concat('챌린지 호스팅 수수료: ', v_room.title), 'challenge_host', p_room_id::text);
  end if;

  return jsonb_build_object('success', true, 'message', '챌린지 참가가 완료됐어요.');
end;
$$;

create or replace function purchase_store_product(
  p_user_id uuid,
  p_product_id text,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_product store_products%rowtype;
  v_res jsonb;
  v_item_id text;
begin
  select * into v_product
  from store_products
  where id = p_product_id and is_active = true;

  if v_product.id is null then
    return jsonb_build_object('success', false, 'message', '판매 중인 상품이 아니에요.');
  end if;

  if exists (select 1 from user_purchases where user_id = p_user_id and product_id = p_product_id)
     and v_product.subtype <> 'ai_interview' then
    return jsonb_build_object('success', false, 'message', '이미 구매한 상품이에요.');
  end if;

  if v_product.stock is not null and v_product.stock <= 0 then
    return jsonb_build_object('success', false, 'message', '품절된 상품이에요.');
  end if;

  v_res := spend_points(p_user_id, v_product.price, concat('상점 구매: ', v_product.title), 'store_product', p_product_id);
  if not coalesce((v_res->>'success')::boolean, false) then
    return jsonb_build_object('success', false, 'message', '포인트가 부족해요.');
  end if;

  insert into user_purchases (user_id, product_id, payload)
  values (p_user_id, p_product_id, coalesce(p_payload, '{}'::jsonb))
  on conflict (user_id, product_id) do update
  set payload = excluded.payload,
      created_at = now();

  if v_product.category = 'identity' then
    v_item_id := coalesce(v_product.payload->>'item_id', p_product_id);
    update profile_customization
    set purchased_items = array_append(
      array_remove(coalesce(purchased_items, '{}'::text[]), v_item_id),
      v_item_id
    )
    where user_id = p_user_id;
  end if;

  if v_product.payload ? 'badge_id' then
    insert into user_badges (user_id, badge_id)
    values (p_user_id, v_product.payload->>'badge_id')
    on conflict (user_id, badge_id) do nothing;
  end if;

  if v_product.stock is not null then
    update store_products set stock = stock - 1 where id = p_product_id and stock > 0;
  end if;

  return jsonb_build_object('success', true, 'message', '상품을 구매했어요.');
end;
$$;

create or replace function purchase_market_note(
  p_user_id uuid,
  p_note_id bigint
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_note market_notes%rowtype;
  v_platform_fee integer;
  v_seller_earnings integer;
  v_res jsonb;
begin
  select * into v_note
  from market_notes
  where id = p_note_id and is_active = true;

  if v_note.id is null then
    return jsonb_build_object('success', false, 'message', '판매 중인 족보가 아니에요.');
  end if;

  if v_note.seller_id = p_user_id then
    return jsonb_build_object('success', false, 'message', '내가 올린 족보는 구매할 수 없어요.');
  end if;

  if exists (select 1 from market_note_purchases where note_id = p_note_id and buyer_id = p_user_id) then
    return jsonb_build_object('success', false, 'message', '이미 구매한 족보예요.');
  end if;

  v_res := spend_points(p_user_id, v_note.price, concat('족보 구매: ', v_note.title), 'note', p_note_id::text);
  if not coalesce((v_res->>'success')::boolean, false) then
    return jsonb_build_object('success', false, 'message', '포인트가 부족해요.');
  end if;

  v_platform_fee := floor(v_note.price * 0.15);
  v_seller_earnings := v_note.price - v_platform_fee;

  insert into market_note_purchases (note_id, buyer_id, seller_id, price, seller_earnings, platform_fee)
  values (p_note_id, p_user_id, v_note.seller_id, v_note.price, v_seller_earnings, v_platform_fee);

  update market_notes
  set purchase_count = purchase_count + 1
  where id = p_note_id;

  perform grant_points(v_note.seller_id, v_seller_earnings, concat('족보 판매 수익: ', v_note.title), 'note_sale', p_note_id::text);
  return jsonb_build_object('success', true, 'message', '족보를 구매했어요.');
end;
$$;

create or replace function create_challenge_room(
  p_user_id uuid,
  p_title text,
  p_description text,
  p_entry_fee integer,
  p_max_participants integer
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_room_id bigint;
begin
  if p_entry_fee < 50 then
    return jsonb_build_object('success', false, 'message', '참가비는 50P 이상이어야 해요.');
  end if;

  if p_max_participants < 3 or p_max_participants > 30 then
    return jsonb_build_object('success', false, 'message', '참가 인원은 3명 이상 30명 이하로 설정해주세요.');
  end if;

  insert into challenge_rooms (
    host_user_id, title, description, entry_fee, max_participants, current_participants, prize_pool, status
  )
  values (
    p_user_id, p_title, p_description, p_entry_fee, p_max_participants, 0, 0, 'WAITING'
  )
  returning id into v_room_id;

  return jsonb_build_object('success', true, 'message', '챌린지 방을 개설했어요.', 'room_id', v_room_id);
end;
$$;

insert into challenge_rooms (host_user_id, title, description, entry_fee, max_participants, current_participants, prize_pool, status)
select null, '새벽 6시 기상 챌린지', '매일 오전 6시 전에 인증샷 업로드. 지각 1회까지 허용.', 500, 10, 3, 1275, 'WAITING'
where not exists (select 1 from challenge_rooms where title = '새벽 6시 기상 챌린지');

insert into challenge_rooms (host_user_id, title, description, entry_fee, max_participants, current_participants, prize_pool, status)
select null, '하루 3시간 순공 챌린지', '타이머 캡처 또는 노션 기록으로 인증하는 정예방.', 300, 8, 5, 1275, 'WAITING'
where not exists (select 1 from challenge_rooms where title = '하루 3시간 순공 챌린지');

insert into store_products (id, category, subtype, title, description, price, payload, is_limited, stock, is_active)
values
  ('name_rainbow', 'identity', 'name_color', '레인보우 닉네임', '게시판과 프로필에서 무지개 그라데이션 이름을 사용합니다.', 1200, '{"item_id":"name_rainbow","name_color":"linear"}', false, null, true),
  ('frame_gold', 'identity', 'frame', '골드 프로필 테두리', '프로필 카드와 아바타에 금빛 테두리를 적용합니다.', 900, '{"item_id":"frame_gold","frame_style":"gold","frame_color":"#f59e0b"}', false, null, true),
  ('frame_neon', 'identity', 'frame', '네온 블루 테두리', '랭킹에서 눈에 띄는 푸른빛 테두리입니다.', 1400, '{"item_id":"frame_neon","frame_style":"neon","frame_color":"#3b82f6"}', false, null, true),
  ('effect_books', 'identity', 'background_effect', '책비 내리는 배경 효과', '배경에 책 아이콘이 흩날리는 학습형 연출입니다.', 700, '{"item_id":"effect_books","bg_object":"books"}', false, null, true),
  ('effect_confetti', 'identity', 'background_effect', '합격 컨페티 효과', '프로필 배경에 축하 컨페티를 추가합니다.', 950, '{"item_id":"effect_confetti","bg_object":"confetti"}', false, null, true),
  ('uniform_science', 'identity', 'avatar_preset', '특목고 교복 파츠: 과고 프리셋', '과학고 느낌의 네이비 교복과 시그니처 배경을 해금합니다.', 2500, '{"item_id":"uniform_science"}', false, null, true),
  ('uniform_foreign', 'identity', 'avatar_preset', '특목고 교복 파츠: 외고 프리셋', '외고 지원자용 와인 톤 교복 프리셋입니다.', 2500, '{"item_id":"uniform_foreign"}', false, null, true),
  ('uniform_kkgscience', 'identity', 'avatar_preset', '경기과고 교복 파츠', '경기과학고 지원자용 프리미엄 교복 세트입니다.', 5000, '{"item_id":"uniform_kkgscience"}', false, null, true),
  ('uniform_seoulscience', 'identity', 'avatar_preset', '서울과고 교복 파츠', '서울과학고 지원자용 프리미엄 교복 세트입니다.', 5000, '{"item_id":"uniform_seoulscience"}', false, null, true),
  ('uniform_hansungscience', 'identity', 'avatar_preset', '한성과고 교복 파츠', '한성과학고 지망생용 교복과 배경 세트입니다.', 4200, '{"item_id":"uniform_hansungscience"}', false, null, true),
  ('uniform_minjok', 'identity', 'avatar_preset', '민사고 교복 파츠', '민사고 지원자용 프리미엄 교복 파츠입니다.', 4500, '{"item_id":"uniform_minjok"}', false, null, true),
  ('uniform_sangsan', 'identity', 'avatar_preset', '상산고 교복 파츠', '상산고 지원자용 교복과 액세서리 세트입니다.', 3600, '{"item_id":"uniform_sangsan"}', false, null, true),
  ('report_science_detail', 'academic', 'report', '경기과고 지원자 상세 통계', '같은 학교 지원자의 평균 점수대와 준비 패턴을 열람합니다.', 500, '{"school_name":"경기과고"}', false, null, true),
  ('report_essay_analysis', 'academic', 'report', '합격생 자소서 분석 리포트', '합격생 자기소개서 공통 키워드와 문항별 구조를 분석합니다.', 800, '{}', false, null, true),
  ('template_mistake_note', 'academic', 'template', '오답 노트 템플릿 PDF', '스코어위키 전용 오답 정리 양식을 해금합니다.', 300, '{}', false, null, true),
  ('ai_interview_ticket', 'academic', 'ai_interview', 'AI 면접 질문권 10문항', '입력한 자소서를 바탕으로 예상 면접 질문 10개를 생성합니다.', 1000, '{}', false, null, true),
  ('badge_early_bird_limited', 'identity', 'limited_badge', '한정판 배지: EARLY BIRD 1기', '1기 새벽 챌린지 기념 한정 배지입니다.', 1800, '{"badge_id":"EARLY-BIRD"}', true, 200, true)
on conflict (id) do update
set category = excluded.category,
    subtype = excluded.subtype,
    title = excluded.title,
    description = excluded.description,
    price = excluded.price,
    payload = excluded.payload,
    is_limited = excluded.is_limited,
    stock = excluded.stock,
    is_active = excluded.is_active;

insert into academic_contents (product_id, content_type, body, download_label)
values
  ('report_science_detail', 'report', E'# 경기과고 지원자 상세 통계\n\n- 내신 1.3등급 이내 비중: 42%\n- 수학/과학 심화 활동 기재 비중: 71%\n- 면접 대비 시작 시점 평균: 원서 6주 전\n- 자기소개서에서 가장 많이 등장한 키워드: 탐구, 실험, 몰입, 팀프로젝트\n\n권장 전략\n1. 탐구 활동을 결과보다 과정 중심으로 정리하세요.\n2. 수학/과학 교과 외 독서 이력을 질문 대비 포인트로 바꾸세요.\n3. 면접은 전공 호기심과 실패 복기 스토리를 꼭 준비하세요.', null),
  ('report_essay_analysis', 'report', E'# 합격생 자소서 분석\n\n공통 구조\n- 지원 동기: 학교 고유 프로그램과 내 경험 연결\n- 성장 과정: 실패 경험과 개선 루프 강조\n- 진로 비전: 추상적 꿈보다 구체적 탐구 주제 제시\n\n문항별 팁\n1. 첫 문장은 결론형으로 시작하세요.\n2. 활동 나열보다 변화한 사고방식을 보여주세요.\n3. 학교명만 바꿔도 성립하는 문장은 과감히 삭제하세요.', null),
  ('template_mistake_note', 'template', E'# 오답 노트 템플릿\n\n1. 문제 출처\n2. 내가 틀린 이유\n3. 개념 공백\n4. 다시 풀 때 체크 포인트\n5. 같은 유형 재발 방지 계획\n\n이 내용을 PDF 형식으로 정리해 사용하면 됩니다.', '오답 노트 템플릿 PDF')
on conflict (product_id) do update
set content_type = excluded.content_type,
    body = excluded.body,
    download_label = excluded.download_label;

alter table profiles enable row level security;
alter table wiki_posts enable row level security;
alter table point_transactions enable row level security;
alter table point_requests enable row level security;
alter table daily_attendance enable row level security;
alter table user_badges enable row level security;
alter table profile_customization enable row level security;
alter table challenge_rooms enable row level security;
alter table challenge_participations enable row level security;
alter table store_products enable row level security;
alter table user_purchases enable row level security;
alter table academic_contents enable row level security;
alter table ai_interview_sessions enable row level security;
alter table market_notes enable row level security;
alter table market_note_purchases enable row level security;

drop policy if exists "profiles read" on profiles;
create policy "profiles read" on profiles for select using (true);
drop policy if exists "profiles insert self" on profiles;
create policy "profiles insert self" on profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles update self" on profiles;
create policy "profiles update self" on profiles for update using (auth.uid() = id or exists (
  select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin')
));

drop policy if exists "wiki read" on wiki_posts;
create policy "wiki read" on wiki_posts for select using (true);
drop policy if exists "wiki insert auth" on wiki_posts;
create policy "wiki insert auth" on wiki_posts for insert with check (auth.role() = 'authenticated');
drop policy if exists "wiki update owner admin" on wiki_posts;
create policy "wiki update owner admin" on wiki_posts for update using (
  auth.uid() = author_id or exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin'))
);

drop policy if exists "point tx self" on point_transactions;
create policy "point tx self" on point_transactions for select using (auth.uid() = user_id);

drop policy if exists "point request self" on point_requests;
create policy "point request self" on point_requests for select using (auth.uid() = user_id);
drop policy if exists "point request insert self" on point_requests;
create policy "point request insert self" on point_requests for insert with check (auth.uid() = user_id);
drop policy if exists "point request admin update" on point_requests;
create policy "point request admin update" on point_requests for update using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin'))
);

drop policy if exists "attendance self" on daily_attendance;
create policy "attendance self" on daily_attendance for select using (auth.uid() = user_id);
drop policy if exists "attendance insert self" on daily_attendance;
create policy "attendance insert self" on daily_attendance for insert with check (auth.uid() = user_id);

drop policy if exists "badges read self" on user_badges;
create policy "badges read self" on user_badges for select using (auth.uid() = user_id);

drop policy if exists "profile customization read all" on profile_customization;
create policy "profile customization read all" on profile_customization for select using (true);
drop policy if exists "profile customization self" on profile_customization;
create policy "profile customization self" on profile_customization for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "challenge rooms read" on challenge_rooms;
create policy "challenge rooms read" on challenge_rooms for select using (true);
drop policy if exists "challenge rooms insert auth" on challenge_rooms;
create policy "challenge rooms insert auth" on challenge_rooms for insert with check (auth.role() = 'authenticated');
drop policy if exists "challenge rooms host update" on challenge_rooms;
create policy "challenge rooms host update" on challenge_rooms for update using (
  auth.uid() = host_user_id or exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin'))
);

drop policy if exists "challenge participation self" on challenge_participations;
create policy "challenge participation self" on challenge_participations for select using (auth.uid() = user_id);
drop policy if exists "challenge participation insert self" on challenge_participations;
create policy "challenge participation insert self" on challenge_participations for insert with check (auth.uid() = user_id);

drop policy if exists "store products read" on store_products;
create policy "store products read" on store_products for select using (true);
drop policy if exists "store products admin" on store_products;
create policy "store products admin" on store_products for all using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin'))
) with check (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin', 'sub_admin'))
);

drop policy if exists "user purchases self" on user_purchases;
create policy "user purchases self" on user_purchases for select using (auth.uid() = user_id);

drop policy if exists "academic contents read" on academic_contents;
create policy "academic contents read" on academic_contents for select using (true);

drop policy if exists "ai sessions self" on ai_interview_sessions;
create policy "ai sessions self" on ai_interview_sessions for select using (auth.uid() = user_id);
drop policy if exists "ai sessions insert self" on ai_interview_sessions;
create policy "ai sessions insert self" on ai_interview_sessions for insert with check (auth.uid() = user_id);

drop policy if exists "market notes read" on market_notes;
create policy "market notes read" on market_notes for select using (true);
drop policy if exists "market notes insert auth" on market_notes;
create policy "market notes insert auth" on market_notes for insert with check (auth.uid() = seller_id);
drop policy if exists "market notes seller update" on market_notes;
create policy "market notes seller update" on market_notes for update using (auth.uid() = seller_id);

drop policy if exists "market note purchases self" on market_note_purchases;
create policy "market note purchases self" on market_note_purchases for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
