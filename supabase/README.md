# Supabase

| ফাইল | কী আছে |
|---|---|
| `schema.sql` | টেবিল আর নিরাপত্তার নিয়ম। বদলাতে হলে এই ফাইলটাই বদলাবেন। |
| `setup.sql` | `schema.sql` আর অ্যাপের এখনকার আসল কন্টেন্ট একসাথে। Supabase-এ শুধু এটাই চালাতে হয়। `node supabase/make-setup.mjs` চালালে তৈরি হয়। |
| `tests/` | নিয়মগুলো ঠিকঠাক কাজ করছে কিনা, তার পরীক্ষা। লাগে একটা খালি Postgres: `PGURL=postgres://user:pass@localhost/postgres supabase/tests/run.sh` |

`setup.sql` আবার চালালেও আগের কিছু হারায় না। নতুন টেবিল বা নিয়ম থাকলে সেগুলো যোগ হয়।
