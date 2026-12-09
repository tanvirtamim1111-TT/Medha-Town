-- setup.sql-এর নিয়মগুলো ঠিক কাজ করছে কিনা। চালানো: supabase/tests/run.sh
\set ON_ERROR_STOP on
\set QUIET on

-- পরীক্ষার ব্যবহারকারী আর কিছু কন্টেন্ট (সুপারইউজার হিসেবে, নিয়মের বাইরে থেকে)
insert into auth.users values
  ('11111111-1111-1111-1111-111111111111', 'owner@test.bd'),
  ('22222222-2222-2222-2222-222222222222', 'editor@test.bd'),
  ('33333333-3333-3333-3333-333333333333', 'stranger@test.bd');
insert into public.chapters (id, subject_id, level, no, title, deleted_at) values
  ('t-live', 'bangla', '5', 1, 'চালু অধ্যায়', null),
  ('t-gone', 'bangla', '5', 2, 'ট্র্যাশের অধ্যায়', now());
insert into public.qas (id, chapter_id, no, q, a, verified, deleted_at) values
  ('t-ok', 't-live', 1, 'প্রশ্ন', 'উত্তর', true, null),
  ('t-draft', 't-live', 2, 'প্রশ্ন', 'উত্তর', false, null),
  ('t-trash', 't-live', 3, 'প্রশ্ন', 'উত্তর', true, now()),
  ('t-orphan', 't-gone', 1, 'প্রশ্ন', 'উত্তর', true, null);
insert into public.decks (id, subject_id, level, no, title, cards, verified) values
  ('t-deck-draft', 'bn-letters', 'kg', 9, 'খসড়া পাঠ', '[]', false);

-- ১. অ্যাপ (anon): শুধু যাচাই করা, ট্র্যাশের বাইরে
set role anon;
do $$ begin
  assert (select count(*) from public.chapters where id like 't-%') = 1, 'anon: শুধু চালু অধ্যায়';
  assert (select array_agg(id) from public.qas where id like 't-%') = array['t-ok'], 'anon: শুধু যাচাই করা উত্তর';
  assert not exists (select 1 from public.decks where id = 't-deck-draft'), 'anon: খসড়া পাঠ দেখা যাবে না';
  assert exists (select 1 from public.decks where verified), 'anon: আগের আসল পাঠ দেখা যাবে';
  begin
    insert into public.chapters (id, subject_id, level, no, title) values ('x', 'bangla', '5', 9, 'x');
    raise exception 'anon লিখতে পারল!';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.my_role();
    raise exception 'anon my_role চালাতে পারল!';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- ২. প্রথম login মালিক হয়, পরের অচেনা জন হয় না
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin assert public.my_role() = 'owner', 'প্রথম জন মালিক'; assert public.my_role() = 'owner', 'আবার ডাকলেও মালিক'; end $$;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
do $$ begin
  assert public.my_role() = 'none', 'অচেনা জন কিছু না';
  assert (select count(*) from public.qas where id like 't-%') = 1, 'অচেনা জন অ্যাপের মতোই দেখে';
  begin
    insert into public.chapters (id, subject_id, level, no, title) values ('x', 'bangla', '5', 9, 'x');
    raise exception 'অচেনা জন লিখতে পারল!';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.add_team_member('stranger@test.bd', 'owner');
    raise exception 'অচেনা জন নিজেকে দলে ঢোকাল!';
  exception when raise_exception then
    if sqlerrm not like 'শুধু মালিক%' then raise; end if;
  end;
end $$;

-- ৩. মালিক সম্পাদক যোগ করেন
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  assert public.add_team_member('Editor@Test.bd ', 'editor') = 'editor', 'সম্পাদক যোগ';
  assert (select count(*) from public.admins) = 2, 'মালিক পুরো দল দেখেন';
  begin
    perform public.add_team_member('nobody@test.bd');
    raise exception 'অজানা ইমেইল যোগ হলো!';
  exception when raise_exception then
    if sqlerrm not like 'এই ইমেইলের%' then raise; end if;
  end;
  begin
    perform public.remove_team_member('11111111-1111-1111-1111-111111111111');
    raise exception 'মালিক নিজেকে সরাতে পারলেন!';
  exception when raise_exception then
    if sqlerrm not like 'নিজেকে%' then raise; end if;
  end;
end $$;

-- ৪. সম্পাদক: যোগ, বদল, ট্র্যাশ, ফেরত পারেন; চিরতরে মুছতে পারেন না
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$
declare n int;
begin
  assert public.my_role() = 'editor', 'সম্পাদকের ভূমিকা';
  assert (select count(*) from public.admins) = 1, 'সম্পাদক শুধু নিজেকে দেখেন';
  assert (select count(*) from public.qas where id like 't-%') = 4, 'দল খসড়া আর ট্র্যাশও দেখে';
  insert into public.chapters (id, subject_id, level, no, title) values ('t-new', 'bangla', '5', 3, 'নতুন');
  assert (select updated_by from public.chapters where id = 't-new') = '22222222-2222-2222-2222-222222222222', 'কে বানাল লেখা থাকে';
  update public.chapters set title = 'নতুন নাম' where id = 't-new';
  update public.chapters set deleted_at = now() where id = 't-new';
  update public.chapters set deleted_at = null where id = 't-new';
  delete from public.chapters where id = 't-new';
  get diagnostics n = row_count;
  assert n = 0, 'সম্পাদক চিরতরে মুছতে পারেন না';
  begin
    insert into public.chapters (id, subject_id, level, no, title) values ('t-dup', 'bangla', '5', 3, 'একই নম্বর');
    raise exception 'একই নম্বরের দুটো অধ্যায় হলো!';
  exception when unique_violation then null;
  end;
  -- ট্র্যাশেরটার নম্বর আবার নেওয়া যায়
  insert into public.chapters (id, subject_id, level, no, title) values ('t-reuse', 'bangla', '5', 2, 'ট্র্যাশের নম্বরে নতুন');
  begin
    perform public.remove_team_member('11111111-1111-1111-1111-111111111111');
    raise exception 'সম্পাদক মালিককে সরালেন!';
  exception when raise_exception then
    if sqlerrm not like 'শুধু মালিক%' then raise; end if;
  end;
end $$;

-- ৫. মালিক চিরতরে মুছতে পারেন; অধ্যায় মুছলে তার উত্তরও যায়
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare n int;
begin
  delete from public.chapters where id = 't-live';
  get diagnostics n = row_count;
  assert n = 1, 'মালিক মুছতে পারেন';
  assert not exists (select 1 from public.qas where chapter_id = 't-live'), 'অধ্যায়ের উত্তরও মুছেছে';
  perform public.remove_team_member('22222222-2222-2222-2222-222222222222');
  assert (select count(*) from public.admins) = 1, 'সম্পাদককে সরানো গেছে';
end $$;
reset role;

-- ৬. প্রশ্নের আকার: ধরন অনুযায়ী নিয়ম, নম্বর ধরন অনুযায়ী আলাদা
insert into public.chapters (id, subject_id, level, no, title) values ('t-shape', 'physics', '9-10', 1, 'বল');
do $$
begin
  insert into public.qas (id, chapter_id, no, kind, q, parts) values ('t-cq', 't-shape', 1, 'creative', 'উদ্দীপক',
    '[{"q":"ক","a":"১"},{"q":"খ","a":"২"},{"q":"গ","a":"৩"},{"q":"ঘ","a":"৪"}]');
  insert into public.qas (id, chapter_id, no, kind, q, options, correct) values ('t-mcq', 't-shape', 1, 'mcq', 'বলের একক?', '["N","J","W","Pa"]', 0);
  insert into public.qas (id, chapter_id, no, kind, q, a) values ('t-ex', 't-shape', 1, 'exercise', 'প্রশ্ন', 'উত্তর');
  insert into public.qas (id, chapter_id, no, kind, q, a_image, board, year) values ('t-img', 't-shape', 2, 'exercise', 'চিত্র আঁকো', 'qas/x.webp', 'dhaka', 2023);
  insert into public.qas (id, chapter_id, no, kind, q_image, a) values ('t-imgq', 't-shape', 3, 'exercise', 'qas/q.webp', 'উত্তর');
  begin
    insert into public.qas (id, chapter_id, no, kind, q, parts) values ('x', 't-shape', 2, 'creative', 'উদ্দীপক', '[{"q":"ক","a":"১"}]');
    raise exception 'তিন অংশের কম সৃজনশীল ঢুকল!';
  exception when check_violation then null;
  end;
  begin
    insert into public.qas (id, chapter_id, no, kind, q, options, correct) values ('x', 't-shape', 2, 'mcq', 'প্রশ্ন', '["a","b","c","d"]', 4);
    raise exception 'ভুল সঠিক-উত্তর ঢুকল!';
  exception when check_violation then null;
  end;
  begin
    insert into public.qas (id, chapter_id, no, kind, q, a) values ('x', 't-shape', 4, 'exercise', 'প্রশ্ন', '  ');
    raise exception 'খালি উত্তর ঢুকল!';
  exception when check_violation then null;
  end;
  begin
    insert into public.qas (id, chapter_id, no, kind, q, a) values ('x', 't-shape', 4, 'exercise', ' ', 'উত্তর');
    raise exception 'খালি প্রশ্ন ঢুকল!';
  exception when check_violation then null;
  end;
  begin
    insert into public.qas (id, chapter_id, no, kind, q, a, board) values ('x', 't-shape', 4, 'exercise', 'প্রশ্ন', 'উত্তর', 'narnia');
    raise exception 'অজানা বোর্ড ঢুকল!';
  exception when check_violation then null;
  end;
  begin
    insert into public.qas (id, chapter_id, no, kind, q, a) values ('x', 't-shape', 1, 'exercise', 'আবার ১', 'উত্তর');
    raise exception 'একই ধরনে একই নম্বর দুবার!';
  exception when unique_violation then null;
  end;
end $$;

-- ৭. যাচাই শুধু মালিকের
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin perform public.add_team_member('editor@test.bd', 'editor'); end $$;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  insert into public.qas (id, chapter_id, no, kind, q, a, verified) values ('t-sneaky', 't-shape', 5, 'short', 'প্রশ্ন', 'উত্তর', true);
  assert not (select verified from public.qas where id = 't-sneaky'), 'সম্পাদক নিজে যাচাই করতে পারেন না';
  assert (select created_by from public.qas where id = 't-sneaky') = '22222222-2222-2222-2222-222222222222', 'কে তুলল লেখা থাকে';
  update public.qas set verified = true where id = 't-sneaky';
  assert not (select verified from public.qas where id = 't-sneaky'), 'বদলেও যাচাই হয় না';
end $$;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  update public.qas set verified = true where id = 't-ex';
  update public.qas set verified = false, review_note = 'বানান ঠিক করুন' where id = 't-sneaky';
  assert (select verified from public.qas where id = 't-ex'), 'মালিক যাচাই করেন';
  assert (select review_note from public.qas where id = 't-sneaky') = 'বানান ঠিক করুন', 'মালিক ফেরত পাঠান';
  assert (select created_by from public.qas where id = 't-sneaky') = '22222222-2222-2222-2222-222222222222', 'মালিক বদলালেও কে তুলেছিল থাকে';
  assert (select count(*) from public.team_stats()) = 2, 'মালিক পুরো দলের হিসাব দেখেন';
  assert (select returned from public.team_stats() where email = 'editor@test.bd') = 1, 'ফেরত আসা প্রশ্ন গোনা হয়';
end $$;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  update public.qas set a = 'ঠিক করা উত্তর' where id = 't-sneaky';
  assert (select review_note from public.qas where id = 't-sneaky') is null, 'ঠিক করে জমা দিলে মন্তব্য মুছে যায়';
  update public.qas set q = 'যাচাই করাটা বদলালাম' where id = 't-ex';
  assert not (select verified from public.qas where id = 't-ex'), 'যাচাই করা প্রশ্ন সম্পাদক বদলালে আবার অপেক্ষায়';
  update public.decks set verified = true where id = 't-deck-draft';
  assert not (select verified from public.decks where id = 't-deck-draft'), 'পাঠও সম্পাদক যাচাই করতে পারেন না';
  assert (select count(*) from public.team_stats()) = 1, 'সম্পাদক শুধু নিজের হিসাব দেখেন';
  assert (select week from public.team_stats()) = 1, 'এই সপ্তাহে একটা তুলেছেন';
  assert (select questions from public.content_stats() where level = '9-10' and subject_id = 'physics') = 6, 'হিসাবে প্রশ্ন গোনা';
  assert (select creative from public.content_stats() where level = '9-10' and subject_id = 'physics') = 1, 'ধরন অনুযায়ী হিসাব';
end $$;

-- ৮. ছবি: দল তোলে শুধু content বাক্সে, মালিক মোছেন
do $$
declare n int;
begin
  insert into storage.objects (bucket_id, name) values ('content', 'qas/a.webp');
  delete from storage.objects where name = 'qas/a.webp';
  get diagnostics n = row_count;
  assert n = 0, 'সম্পাদক ছবি মুছতে পারেন না';
end $$;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
do $$ begin
  begin
    insert into storage.objects (bucket_id, name) values ('content', 'qas/b.webp');
    raise exception 'অচেনা জন ছবি তুলল!';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.content_stats();
    raise exception 'অচেনা জন হিসাব দেখল!';
  exception when raise_exception then
    if sqlerrm not like 'শুধু দলের%' then raise; end if;
  end;
end $$;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare n int;
begin
  delete from storage.objects where name = 'qas/a.webp';
  get diagnostics n = row_count;
  assert n = 1, 'মালিক ছবি মুছতে পারেন';
end $$;
reset role;
\echo সব পরীক্ষা পাস
