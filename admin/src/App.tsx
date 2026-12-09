import { useEffect, useState } from 'react';

import { store, type Me, type Role } from './data';
import { Content } from './ui/Content';
import { Button, Field, Loading, UiProvider, useAction } from './ui/kit';
import { Team } from './ui/Team';
import { Trash } from './ui/Trash';

type Tab = 'content' | 'trash' | 'team';

export default function App() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    store.me().then(setMe, (e: unknown) => {
      setError(e instanceof Error ? e.message : 'চালু করা যায়নি।');
      setMe(null);
    });
  }, []);

  async function signOut() {
    await store.signOut();
    setMe(store.demo ? await store.me() : null);
  }

  return (
    <UiProvider>
      {me === undefined ? (
        <div className="center">
          <Loading />
        </div>
      ) : !me ? (
        <Login error={error} onIn={setMe} />
      ) : me.role === 'none' ? (
        <div className="center">
          <div className="panel narrow">
            <h1>প্রবেশাধিকার নেই</h1>
            <p>
              {me.email} দিয়ে login হয়েছে, কিন্তু এই ইমেইল দলে নেই। মালিককে বলুন <strong>দল</strong> পাতায় আপনাকে যোগ করতে।
            </p>
            <Button kind="line" onClick={() => void signOut()}>
              অন্য ইমেইলে ঢুকুন
            </Button>
          </div>
        </div>
      ) : (
        <Shell me={me} role={me.role} onSignOut={() => void signOut()} />
      )}
    </UiProvider>
  );
}

function Shell({ me, role, onSignOut }: { me: Me; role: Role; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>('content');
  const tabs: [Tab, string][] = [
    ['content', 'কন্টেন্ট'],
    ['trash', 'ট্র্যাশ'],
    ...(role === 'owner' ? ([['team', 'দল']] as [Tab, string][]) : []),
  ];
  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className="logo" aria-hidden>
            ম
          </span>
          <span>
            <strong>মেধা টাউন</strong>
            <span className="brand-sub">কন্টেন্ট প্যানেল</span>
          </span>
        </div>
        <nav className="tabs" aria-label="পাতা">
          {tabs.map(([id, name]) => (
            <button key={id} type="button" className={`tab ${tab === id ? 'tab-on' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
              {name}
            </button>
          ))}
        </nav>
        <div className="who">
          <span className="who-mail">{me.email}</span>
          <Button kind="quiet" onClick={onSignOut}>
            {store.demo ? 'নমুনা আবার শুরু' : 'বের হোন'}
          </Button>
        </div>
      </header>
      {store.demo ? (
        <p className="demo">
          <strong>নমুনা মোড:</strong> যা করবেন, শুধু এই ব্রাউজারে থাকবে, ছাত্রদের অ্যাপে যাবে না। Supabase-এর চাবি বসালে আসল প্যানেল চালু হবে।
        </p>
      ) : null}
      <main className="main">{tab === 'content' ? <Content /> : tab === 'trash' ? <Trash role={role} /> : <Team />}</main>
    </div>
  );
}

function Login({ error, onIn }: { error: string | null; onIn: (me: Me) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, run } = useAction();
  return (
    <div className="center">
      <form
        className="panel narrow form"
        onSubmit={(e) => {
          e.preventDefault();
          void run(async () => onIn(await store.signIn(email, password)));
        }}>
        <div className="brand brand-big">
          <span className="logo" aria-hidden>
            ম
          </span>
          <span>
            <strong>মেধা টাউন</strong>
            <span className="brand-sub">কন্টেন্ট প্যানেল</span>
          </span>
        </div>
        <p className="muted">Supabase-এ বানানো ইমেইল আর পাসওয়ার্ড দিয়ে ঢুকুন। প্রথম যিনি ঢোকেন, তিনিই মালিক হন।</p>
        {error ? <p className="error">{error}</p> : null}
        <Field label="ইমেইল">
          <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="পাসওয়ার্ড">
          <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" busy={busy} disabled={!email.trim() || !password}>
          ঢুকুন
        </Button>
      </form>
    </div>
  );
}
