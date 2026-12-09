-- এই ফাইলটা বানানো হয় supabase/make-setup.mjs দিয়ে। হাতে বদলাবেন না; schema.sql বদলে আবার বানান।
-- Supabase → SQL Editor → New query → পুরোটা paste → Run

-- মেধা টাউন: কন্টেন্টের টেবিল আর নিরাপত্তার নিয়ম।
-- Supabase-এর SQL Editor-এ চালান। আবার চালালেও কিছু হারায় না; পুরোনো database-ও নতুন আকারে আসে।
--
-- কে কী পারে:
--   যে কেউ (অ্যাপ)      শুধু পড়তে পারে, আর শুধু যা যাচাই করা এবং ট্র্যাশে নেই
--   সম্পাদক (editor)    যোগ, বদল, ট্র্যাশে পাঠানো, ট্র্যাশ থেকে ফেরানো, ছবি তোলা। যাচাই করতে পারেন না:
--                       তাঁর তোলা বা বদলানো সব কিছু "যাচাইয়ের অপেক্ষায়" থাকে।
--   মালিক (owner)       সব, সাথে যাচাই, ফেরত পাঠানো, চিরতরে মোছা আর দলে লোক যোগ করা
-- প্যানেলে প্রথম যিনি login করেন, তিনিই মালিক হন।

-- ১. টেবিল -------------------------------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

-- অধ্যায় (প্রথম থেকে দশম)। id: শ্রেণি-বিষয়-অধ্যায় নং, যেমন 5-bangla-3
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

-- প্রশ্ন। ধরন অনুযায়ী আকার আলাদা:
--   exercise, short   q = প্রশ্ন, a = উত্তর
--   creative          q = উদ্দীপক, parts = [{ "q": "...", "a": "...", "image": null }] × ৪ (ক, খ, গ, ঘ)
--   mcq               q = প্রশ্ন, options = ["...", "...", "...", "..."], correct = ০–৩, a = ব্যাখ্যা (ঐচ্ছিক)
-- q_image আর a_image: ছবির ঠিকানা, Storage-এর "content" বাক্সে। যাচাই না করা প্রশ্ন অ্যাপে যায় না।
create table if not exists public.qas (
  id text primary key,
  chapter_id text not null references public.chapters (id) on delete cascade,
  no int not null check (no > 0),
  kind text not null default 'exercise' check (kind in ('exercise', 'short', 'creative', 'mcq')),
  q text not null default '',
  a text not null default '',
  verified boolean not null default false,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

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

-- ২. নতুন ঘর (আগের database-এও যোগ হয়) ------------------------------------------

alter table public.chapters add column if not exists created_at timestamptz not null default now();
alter table public.chapters add column if not exists created_by uuid;

alter table public.qas add column if not exists q_image text;
alter table public.qas add column if not exists a_image text;
alter table public.qas add column if not exists parts jsonb;
alter table public.qas add column if not exists options jsonb;
alter table public.qas add column if not exists correct smallint;
alter table public.qas add column if not exists board text;
alter table public.qas add column if not exists year smallint;
alter table public.qas add column if not exists review_note text;
alter table public.qas add column if not exists created_at timestamptz not null default now();
alter table public.qas add column if not exists created_by uuid;
alter table public.qas alter column q set default '';
alter table public.qas alter column a set default '';

alter table public.decks add column if not exists review_note text;
alter table public.decks add column if not exists created_at timestamptz not null default now();
alter table public.decks add column if not exists created_by uuid;

-- আগে সৃজনশীল বা বহুনির্বাচনি সাধারণ লেখা হিসেবে তোলা থাকলে, নতুন কাঠামোয় না আসা পর্যন্ত সাধারণ প্রশ্ন হিসেবে রাখা
update public.qas
set review_note = 'আগে "' || case kind when 'creative' then 'সৃজনশীল' else 'বহুনির্বাচনি' end
      || '" ধরনে সাধারণ লেখা হিসেবে ছিল। নতুন কাঠামোয় আবার তুলুন।',
    kind = 'exercise'
where kind in ('creative', 'mcq') and parts is null and options is null;

-- ৩. আকারের নিয়ম -------------------------------------------------------------

alter table public.qas drop constraint if exists qas_q_check;
alter table public.qas drop constraint if exists qas_a_check;
alter table public.qas drop constraint if exists qas_shape;
alter table public.qas add constraint qas_shape check (
  (length(btrim(q)) > 0 or q_image is not null)
  and case kind
    when 'creative' then jsonb_typeof(parts) = 'array' and jsonb_array_length(parts) = 4
    when 'mcq' then jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4 and correct between 0 and 3
    else length(btrim(a)) > 0 or a_image is not null
  end
);
alter table public.qas drop constraint if exists qas_board;
alter table public.qas add constraint qas_board check (
  board is null or board in ('dhaka', 'rajshahi', 'cumilla', 'jashore', 'chattogram', 'barishal', 'sylhet', 'dinajpur', 'mymensingh', 'all', 'madrasah', 'technical')
);
alter table public.qas drop constraint if exists qas_year;
alter table public.qas add constraint qas_year check (year is null or year between 1990 and 2100);

create index if not exists chapters_book on public.chapters (level, subject_id);
-- একই বইয়ে একই নম্বরের দুটো চালু অধ্যায় না (ট্র্যাশেরটা গোনা হয় না)
create unique index if not exists chapters_no on public.chapters (level, subject_id, no) where deleted_at is null;
create index if not exists qas_chapter on public.qas (chapter_id);
-- প্রশ্নের নম্বর ধরন অনুযায়ী আলাদা: অনুশীলনীর ১ আর সৃজনশীলের ১ দুটোই থাকতে পারে
drop index if exists public.qas_no;
create unique index if not exists qas_no_kind on public.qas (chapter_id, kind, no) where deleted_at is null;
create index if not exists qas_waiting on public.qas (updated_at) where not verified and deleted_at is null;
create index if not exists decks_book on public.decks (level, subject_id);
create unique index if not exists decks_no on public.decks (level, subject_id, no) where deleted_at is null;

-- ৪. পরিচয় -------------------------------------------------------------------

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

-- ৫. কে বানাল, কে বদলাল, কে যাচাই করল ---------------------------------------------

create or replace function public.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.created_by := auth.uid();
  else
    new.created_at := old.created_at;
    new.created_by := old.created_by;
  end if;
  return new;
end $$;

-- যাচাই শুধু মালিকের। সম্পাদক কিছু তুললে বা বদলালে সেটা যাচাইয়ের অপেক্ষায় যায়,
-- আর মালিকের ফেরত পাঠানোর মন্তব্য মুছে যায় (ঠিক করে আবার জমা দেওয়া হলো)।
-- SQL Editor থেকে (কোনো user ছাড়া) চালালে কিছু বদলায় না।
create or replace function public.review_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null or public.is_owner() then
    return new;
  end if;
  new.verified := false;
  new.review_note := null;
  return new;
end $$;

drop trigger if exists touch on public.chapters;
create trigger touch before insert or update on public.chapters for each row execute function public.touch();
drop trigger if exists touch on public.qas;
create trigger touch before insert or update on public.qas for each row execute function public.touch();
drop trigger if exists touch on public.decks;
create trigger touch before insert or update on public.decks for each row execute function public.touch();
drop trigger if exists review_guard on public.qas;
create trigger review_guard before insert or update on public.qas for each row execute function public.review_guard();
drop trigger if exists review_guard on public.decks;
create trigger review_guard before insert or update on public.decks for each row execute function public.review_guard();

-- ৬. হিসাব: কোন শ্রেণি-বিষয়ে কতটা উঠল, আর কে কতটা তুলল --------------------------------

create or replace function public.content_stats()
returns table (
  level text, subject_id text, chapters int, lessons int, lessons_verified int,
  questions int, verified int, returned int, exercise int, short int, creative int, mcq int
)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'শুধু দলের সদস্যরা দেখতে পারেন';
  end if;
  return query
  with ch as (
    select c.level, c.subject_id, count(*)::int as chapters
    from public.chapters c where c.deleted_at is null group by 1, 2
  ), q as (
    select c.level, c.subject_id,
      count(*)::int as questions,
      (count(*) filter (where q.verified))::int as verified,
      (count(*) filter (where not q.verified and q.review_note is not null))::int as returned,
      (count(*) filter (where q.kind = 'exercise'))::int as exercise,
      (count(*) filter (where q.kind = 'short'))::int as short,
      (count(*) filter (where q.kind = 'creative'))::int as creative,
      (count(*) filter (where q.kind = 'mcq'))::int as mcq
    from public.qas q join public.chapters c on c.id = q.chapter_id
    where q.deleted_at is null and c.deleted_at is null group by 1, 2
  ), d as (
    select d.level, d.subject_id, count(*)::int as lessons, (count(*) filter (where d.verified))::int as lessons_verified
    from public.decks d where d.deleted_at is null group by 1, 2
  )
  select level, subject_id,
    coalesce(ch.chapters, 0), coalesce(d.lessons, 0), coalesce(d.lessons_verified, 0),
    coalesce(q.questions, 0), coalesce(q.verified, 0), coalesce(q.returned, 0),
    coalesce(q.exercise, 0), coalesce(q.short, 0), coalesce(q.creative, 0), coalesce(q.mcq, 0)
  from ch full join q using (level, subject_id) full join d using (level, subject_id);
end $$;

-- মালিক পুরো দলের হিসাব দেখেন, সম্পাদক শুধু নিজের। "আজ" মানে বাংলাদেশের সময়ে আজ।
create or replace function public.team_stats()
returns table (user_id uuid, email text, role text, today int, week int, total int, verified int, returned int)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'শুধু দলের সদস্যরা দেখতে পারেন';
  end if;
  return query
  select a.user_id, a.email, a.role,
    (count(q.id) filter (where q.created_at >= date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'))::int,
    (count(q.id) filter (where q.created_at >= now() - interval '7 days'))::int,
    count(q.id)::int,
    (count(q.id) filter (where q.verified))::int,
    (count(q.id) filter (where not q.verified and q.review_note is not null))::int
  from public.admins a
  left join public.qas q on q.created_by = a.user_id and q.deleted_at is null
  where public.is_owner() or a.user_id = auth.uid()
  group by a.user_id, a.email, a.role
  order by count(q.id) desc, a.email;
end $$;

-- ৭. নিয়ম (Row Level Security) -------------------------------------------------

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

-- প্রশ্ন: অ্যাপ পায় শুধু যাচাই করা, আর যার অধ্যায়ও ট্র্যাশে নেই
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

-- ৮. ছবি: Storage-এর "content" বাক্স। যে কেউ দেখতে পারে (অ্যাপ), তুলতে পারে দল, মুছতে পারেন মালিক।
-- প্যানেল ছবি ছোট করে (webp, ১৪০০ পিক্সেলের মধ্যে) তারপর তোলে; একটা ছবি ১ MB-এর বেশি না।

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content', 'content', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- মোছার আগে ফাইলটা দেখতে পাওয়া লাগে, তাই দলের জন্য দেখার নিয়মও
drop policy if exists "team sees content images" on storage.objects;
create policy "team sees content images" on storage.objects
  for select to authenticated using (bucket_id = 'content' and public.is_admin());
drop policy if exists "team uploads content images" on storage.objects;
create policy "team uploads content images" on storage.objects
  for insert to authenticated with check (bucket_id = 'content' and public.is_admin());
drop policy if exists "owner deletes content images" on storage.objects;
create policy "owner deletes content images" on storage.objects
  for delete to authenticated using (bucket_id = 'content' and public.is_owner());

-- ৯. অনুমতি: অ্যাপ শুধু পড়ে; দলের কাজ ওপরের নিয়ম মেনে -------------------------

revoke all on public.admins, public.chapters, public.qas, public.decks from anon, authenticated;
grant select on public.chapters, public.qas, public.decks to anon;
grant select, insert, update, delete on public.chapters, public.qas, public.decks to authenticated;
grant select on public.admins to authenticated;

revoke all on function public.my_role(), public.add_team_member(text, text), public.remove_team_member(uuid),
  public.content_stats(), public.team_stats() from public, anon;
grant execute on function public.my_role(), public.add_team_member(text, text), public.remove_team_member(uuid),
  public.content_stats(), public.team_stats() to authenticated;
grant execute on function public.is_admin(), public.is_owner() to anon, authenticated;

-- ৬. অ্যাপে এখন যে আসল কন্টেন্ট আছে -----------------------------------------------

insert into public.decks (id, subject_id, level, no, title, title_en, cards, verified) values ('nursery-bn-letters-1', 'bn-letters', 'nursery', 1, 'স্বরবর্ণ', 'Vowels', '[{"big":"অ","word":"অজগর","en":"python","picture":"🐍"},{"big":"আ","word":"আম","en":"mango","picture":"🥭"},{"big":"ই","word":"ইলিশ","en":"hilsa","picture":"🐟"},{"big":"ঈ","word":"ঈগল","en":"eagle","picture":"🦅"},{"big":"ঊ","word":"ঊষা","en":"dawn","picture":"🌅"},{"big":"ঋ","word":"ঋষি","en":"sage","picture":"🧘"},{"big":"এ","word":"একতারা","en":"ektara","picture":"🪕"},{"big":"ঐ","word":"ঐরাবত","en":"elephant","picture":"🐘"},{"big":"ও","word":"ওল","en":"yam","picture":"🍠"},{"big":"ঔ","word":"ঔষধ","en":"medicine","picture":"💊"}]'::jsonb, true) on conflict (id) do nothing;
