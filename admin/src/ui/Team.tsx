import { useState } from 'react';

import { store, type Role } from '../data';
import { Badge, Button, Field, Loading, useAction, useLoad, useUi } from './kit';

// দল: কারা প্যানেল চালাতে পারেন। শুধু মালিক দেখেন।

const ROLE: Record<Role, string> = { owner: 'মালিক', editor: 'সম্পাদক' };

export function Team() {
  const list = useLoad(() => store.team(), []);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('editor');
  const { busy, run } = useAction();
  const { confirm } = useUi();

  async function add() {
    if (await run(() => store.addMember(email, role), 'দলে যোগ হয়েছে')) {
      setEmail('');
      list.reload();
    }
  }

  async function remove(userId: string, who: string) {
    const yes = await confirm({ title: 'দল থেকে সরাবেন?', body: `${who} আর প্যানেলে ঢুকতে পারবেন না।`, yes: 'সরিয়ে দাও', danger: true });
    if (yes && (await run(() => store.removeMember(userId), 'সরানো হয়েছে'))) list.reload();
  }

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>দল</h2>
            <p className="muted">সম্পাদক যোগ, বদল আর ট্র্যাশে পাঠাতে পারেন। চিরতরে মোছা আর দল সামলানো শুধু মালিকের।</p>
          </div>
        </div>
        {list.error ? <p className="error">{list.error}</p> : null}
        {!list.data ? (
          <Loading />
        ) : (
          <ul className="list">
            {list.data.map((m) => (
              <li key={m.user_id} className="item item-static">
                <span className="item-main">{m.email}</span>
                <span className="row">
                  <Badge tone={m.role === 'owner' ? 'good' : 'plain'}>{ROLE[m.role]}</Badge>
                  {m.role !== 'owner' ? (
                    <Button kind="quiet" busy={busy} onClick={() => void remove(m.user_id, m.email)}>
                      সরান
                    </Button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>নতুন সদস্য</h2>
        <ol className="steps">
          <li>
            Supabase-এ যান: <strong>Authentication → Users → Add user → Create new user</strong>। ইমেইল আর একটা পাসওয়ার্ড দিন, <strong>Auto Confirm User</strong>{' '}
            চালু রাখুন।
          </li>
          <li>তারপর সেই ইমেইল এখানে লিখে যোগ করুন, আর পাসওয়ার্ডটা তাঁকে জানিয়ে দিন।</li>
        </ol>
        <form
          className="row row-end-align"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) void add();
          }}>
          <Field label="ইমেইল">
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teacher@example.com" />
          </Field>
          <Field label="ভূমিকা">
            <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              <option value="editor">সম্পাদক</option>
              <option value="owner">মালিক</option>
            </select>
          </Field>
          <Button type="submit" busy={busy} disabled={!email.trim()}>
            যোগ করুন
          </Button>
        </form>
      </section>
    </div>
  );
}
