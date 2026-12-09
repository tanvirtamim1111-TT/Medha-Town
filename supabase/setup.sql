-- এই ফাইলটা বানানো হয় supabase/make-setup.mjs দিয়ে। হাতে বদলাবেন না; schema.sql বদলে আবার বানান।
-- Supabase → SQL Editor → New query → পুরোটা paste → Run

-- মেধা টাউন: কন্টেন্টের টেবিল আর নিরাপত্তার নিয়ম।
-- Supabase-এর SQL Editor-এ চালান। আবার চালালেও কিছু হারায় না।
--
-- কে কী পারে:
--   যে কেউ (অ্যাপ)      শুধু পড়তে পারে, আর শুধু যা যাচাই করা এবং ট্র্যাশে নেই
--   সম্পাদক (editor)    যোগ, বদল, ট্র্যাশে পাঠানো, ট্র্যাশ থেকে ফেরানো
--   মালিক (owner)       সব, সাথে চিরতরে মোছা আর দলে লোক যোগ করা
-- প্যানেলে প্রথম যিনি login করেন, তিনিই মালিক হন।

-- ১. টেবিল -------------------------------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

-- অধ্যায় (প্রথম থেকে দশম)। id আগের মতোই: শ্রেণি-বিষয়-অধ্যায় নং, যেমন 5-bangla-3
create table if not exists public.chapters (
  id text primary key,
  subject_id text not null,
  level text not null check (level in ('nursery', 'kg', '1', '2', '3', '4', '5', '6', '7', '8', '9-10')),
  no int not null check (no > 0),
  title text not null check (length(btrim(title)) > 0),
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create index if not exists chapters_book on public.chapters (level, subject_id);
-- একই বইয়ে একই নম্বরের দুটো চালু অধ্যায় না (ট্র্যাশেরটা গোনা হয় না)
create unique index if not exists chapters_no on public.chapters (level, subject_id, no) where deleted_at is null;

-- প্রশ্ন-উত্তর। যাচাই না করা উত্তর অ্যাপে যায় না।
create table if not exists public.qas (
  id text primary key,
  chapter_id text not null references public.chapters (id) on delete cascade,
  no int not null check (no > 0),
  kind text not null default 'exercise' check (kind in ('exercise', 'short', 'creative', 'mcq')),
  q text not null check (length(btrim(q)) > 0),
  a text not null check (length(btrim(a)) > 0),
  verified boolean not null default false,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create index if not exists qas_chapter on public.qas (chapter_id);
create unique index if not exists qas_no on public.qas (chapter_id, no) where deleted_at is null;

-- ছোটদের পাঠ। কার্ডগুলো পাঠের ভেতরেই থাকে: [{ "big": "অ", "word": "অজগর", "en": "python", "picture": "🐍" }]
create table if not exists public.decks (
  id text primary key,
  subject_id text not null,
  level text not null check (level in ('nursery', 'kg', '1', '2', '3', '4', '5', '6', '7', '8', '9-10')),
  no int not null check (no > 0),
  title text not null check (length(btrim(title)) > 0),
  title_en text not null default '',
  cards jsonb not null default '[]' check (jsonb_typeof(cards) = 'array'),
  verified boolean not null default false,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create index if not exists decks_book on public.decks (level, subject_id);
create unique index if not exists decks_no on public.decks (level, subject_id, no) where deleted_at is null;

-- ২. কে বদলাল, কখন -----------------------------------------------------------

create or replace function public.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

drop trigger if exists touch on public.chapters;
create trigger touch before insert or update on public.chapters for each row execute function public.touch();
drop trigger if exists touch on public.qas;
create trigger touch before insert or update on public.qas for each row execute function public.touch();
drop trigger if exists touch on public.decks;
create trigger touch before insert or update on public.decks for each row execute function public.touch();

-- ৩. পরিচয় -------------------------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

-- প্যানেলে login করলেই এটা ডাকা হয়। কেউ মালিক না থাকলে, যিনি ডাকলেন তিনিই মালিক।
-- ফেরত দেয়: 'owner', 'editor', নয়তো 'none' (প্রবেশাধিকার নেই)
create or replace function public.my_role() returns text
language plpgsql security definer set search_path = '' as $$
declare
  found text;
begin
  if auth.uid() is null then
    return 'none';
  end if;
  lock table public.admins in share row exclusive mode;
  select role into found from public.admins where user_id = auth.uid();
  if found is not null then
    return found;
  end if;
  if exists (select 1 from public.admins) then
    return 'none';
  end if;
  insert into public.admins (user_id, email, role)
  select id, coalesce(email, ''), 'owner' from auth.users where id = auth.uid();
  return 'owner';
end $$;

-- মালিক দলে লোক যোগ করেন। আগে Supabase-এ (Authentication → Users) তাঁর user বানাতে হয়।
create or replace function public.add_team_member(member_email text, member_role text default 'editor') returns text
language plpgsql security definer set search_path = '' as $$
declare
  member uuid;
begin
  if not public.is_owner() then
    raise exception 'শুধু মালিক দলে লোক যোগ করতে পারেন';
  end if;
  if member_role not in ('owner', 'editor') then
    raise exception 'ভূমিকা ঠিক নেই';
  end if;
  select id into member from auth.users where lower(email) = lower(btrim(member_email));
  if member is null then
    raise exception 'এই ইমেইলের কোনো user নেই। আগে Supabase-এ user বানান।';
  end if;
  insert into public.admins (user_id, email, role) values (member, lower(btrim(member_email)), member_role)
  on conflict (user_id) do update set role = excluded.role;
  return member_role;
end $$;

create or replace function public.remove_team_member(member uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then
    raise exception 'শুধু মালিক দল থেকে কাউকে সরাতে পারেন';
  end if;
  if member = auth.uid() then
    raise exception 'নিজেকে সরানো যায় না';
  end if;
  delete from public.admins where user_id = member;
end $$;

-- ৪. নিয়ম (Row Level Security) -------------------------------------------------

alter table public.admins enable row level security;
alter table public.chapters enable row level security;
alter table public.qas enable row level security;
alter table public.decks enable row level security;

drop policy if exists "see own row, owner sees team" on public.admins;
create policy "see own row, owner sees team" on public.admins
  for select to authenticated using (user_id = auth.uid() or public.is_owner());

-- অধ্যায়
drop policy if exists "app reads live chapters" on public.chapters;
create policy "app reads live chapters" on public.chapters
  for select to anon, authenticated using (deleted_at is null);
drop policy if exists "team reads all chapters" on public.chapters;
create policy "team reads all chapters" on public.chapters
  for select to authenticated using (public.is_admin());
drop policy if exists "team adds chapters" on public.chapters;
create policy "team adds chapters" on public.chapters
  for insert to authenticated with check (public.is_admin());
drop policy if exists "team changes chapters" on public.chapters;
create policy "team changes chapters" on public.chapters
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "owner deletes chapters" on public.chapters;
create policy "owner deletes chapters" on public.chapters
  for delete to authenticated using (public.is_owner());

-- প্রশ্ন-উত্তর: অ্যাপ পায় শুধু যাচাই করা, আর যার অধ্যায়ও ট্র্যাশে নেই
drop policy if exists "app reads verified answers" on public.qas;
create policy "app reads verified answers" on public.qas
  for select to anon, authenticated using (
    verified and deleted_at is null
    and exists (select 1 from public.chapters c where c.id = chapter_id and c.deleted_at is null)
  );
drop policy if exists "team reads all answers" on public.qas;
create policy "team reads all answers" on public.qas
  for select to authenticated using (public.is_admin());
drop policy if exists "team adds answers" on public.qas;
create policy "team adds answers" on public.qas
  for insert to authenticated with check (public.is_admin());
drop policy if exists "team changes answers" on public.qas;
create policy "team changes answers" on public.qas
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "owner deletes answers" on public.qas;
create policy "owner deletes answers" on public.qas
  for delete to authenticated using (public.is_owner());

-- ছোটদের পাঠ
drop policy if exists "app reads verified lessons" on public.decks;
create policy "app reads verified lessons" on public.decks
  for select to anon, authenticated using (verified and deleted_at is null);
drop policy if exists "team reads all lessons" on public.decks;
create policy "team reads all lessons" on public.decks
  for select to authenticated using (public.is_admin());
drop policy if exists "team adds lessons" on public.decks;
create policy "team adds lessons" on public.decks
  for insert to authenticated with check (public.is_admin());
drop policy if exists "team changes lessons" on public.decks;
create policy "team changes lessons" on public.decks
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "owner deletes lessons" on public.decks;
create policy "owner deletes lessons" on public.decks
  for delete to authenticated using (public.is_owner());

-- ৫. অনুমতি: অ্যাপ শুধু পড়ে; দলের কাজ ওপরের নিয়ম মেনে -------------------------

revoke all on public.admins, public.chapters, public.qas, public.decks from anon, authenticated;
grant select on public.chapters, public.qas, public.decks to anon;
grant select, insert, update, delete on public.chapters, public.qas, public.decks to authenticated;
grant select on public.admins to authenticated;

revoke all on function public.my_role(), public.add_team_member(text, text), public.remove_team_member(uuid) from public, anon;
grant execute on function public.my_role(), public.add_team_member(text, text), public.remove_team_member(uuid) to authenticated;
grant execute on function public.is_admin(), public.is_owner() to anon, authenticated;

-- ৬. অ্যাপে এখন যে আসল কন্টেন্ট আছে -----------------------------------------------

insert into public.decks (id, subject_id, level, no, title, title_en, cards, verified) values ('nursery-bn-letters-1', 'bn-letters', 'nursery', 1, 'স্বরবর্ণ', 'Vowels', '[{"big":"অ","word":"অজগর","en":"python","picture":"🐍"},{"big":"আ","word":"আম","en":"mango","picture":"🥭"},{"big":"ই","word":"ইলিশ","en":"hilsa","picture":"🐟"},{"big":"ঈ","word":"ঈগল","en":"eagle","picture":"🦅"},{"big":"ঊ","word":"ঊষা","en":"dawn","picture":"🌅"},{"big":"ঋ","word":"ঋষি","en":"sage","picture":"🧘"},{"big":"এ","word":"একতারা","en":"ektara","picture":"🪕"},{"big":"ঐ","word":"ঐরাবত","en":"elephant","picture":"🐘"},{"big":"ও","word":"ওল","en":"yam","picture":"🍠"},{"big":"ঔ","word":"ঔষধ","en":"medicine","picture":"💊"}]'::jsonb, true) on conflict (id) do nothing;
