-- Supabase SQL Editor에 붙여넣고 Run 누르세요

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  nickname text not null,
  created_at timestamptz default now()
);

create table wiki_posts (
  id bigint generated always as identity primary key,
  school_name text not null,
  category text not null check (category in ('면접','내신','팁')),
  content text not null,
  likes_count int default 0,
  author_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table wiki_posts enable row level security;

create policy "누구나 읽기" on profiles for select using (true);
create policy "본인만 등록" on profiles for insert with check (auth.uid() = id);
create policy "본인만 수정" on profiles for update using (auth.uid() = id);

create policy "누구나 읽기" on wiki_posts for select using (true);
create policy "로그인 유저만 등록" on wiki_posts for insert with check (auth.role() = 'authenticated');
create policy "좋아요 업데이트" on wiki_posts for update using (auth.role() = 'authenticated');

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
