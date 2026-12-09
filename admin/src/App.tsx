import { useCallback, useEffect, useState } from 'react';

import { bnDigits, store, type Me, type Role } from './data';
import { Content } from './ui/Content';
import { Guide } from './ui/Guide';
import { Button, Field, Loading, MeProvider, UiProvider, useAction } from './ui/kit';
import { Progress } from './ui/Progress';
import { Review } from './ui/Review';
import { Team } from './ui/Team';
import { Trash } from './ui/Trash';
import wordmark from './assets/logo-wordmark.png';

type Tab = 'content' | 'review' | 'progress' | 'guide' | 'trash' | 'team';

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
  // যাচাইয়ের অপেক্ষায় (মালিক) বা ফেরত আসা (সম্পাদক) কয়টা, ট্যাবের পাশে দেখায়
  const [count, setCount] = useState(0);
  useEffect(() => {
    let live = true;
    store.review(role === 'owner' ? 'waiting' : 'returned').then(
      (r) => live && setCount(r.qas.length + r.decks.length),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [tab, role]);
  const onCount = useCallback((n: number) => setCount(n), []);

  const tabs: [Tab, string][] = [
    ['content', 'কন্টেন্ট'],
    ['review', role === 'owner' ? 'যাচাই' : 'ফেরত এসেছে'],
    ['progress', 'হিসাব'],
    ['guide', 'নির্দেশিকা'],
    ['trash', 'ট্র্যাশ'],
    ...(role === 'owner' ? ([['team', 'দল']] as [Tab, string][]) : []),
  ];
  return (
    <MeProvider value={me}>
      <div className="shell">
        <header className="top">
          <div className="brand">
            <span className="logo" aria-hidden>
              <img src={wordmark} alt="" />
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
                {id === 'review' && count ? <span className={`tab-n ${role === 'owner' ? '' : 'tab-n-bad'}`}>{bnDigits(count)}</span> : null}
              </button>
            ))}
          </nav>
          <div className="who">
            <span className="who-mail">
              {me.email}
              {store.demo ? '' : role === 'owner' ? ' · মালিক' : ' · সম্পাদক'}
            </span>
            <Button kind="quiet" onClick={onSignOut}>
              {store.demo ? 'নমুনা আবার শুরু' : 'বের হোন'}
            </Button>
          </div>
        </header>
        {store.demo ? (
          <p className="demo">
            <strong>নমুনা মোড:</strong> যা করবেন, শুধু এই ব্রাউজারে থাকবে, ছাত্রদের অ্যাপে যাবে না। ছবিও এই ব্রাউজারেই থাকে।
          </p>
        ) : null}
        <main className="main">
          {tab === 'content' ? (
            <Content />
          ) : tab === 'review' ? (
            <Review onCount={onCount} />
          ) : tab === 'progress' ? (
            <Progress />
          ) : tab === 'guide' ? (
            <Guide />
          ) : tab === 'trash' ? (
            <Trash role={role} />
          ) : (
            <Team />
          )}
        </main>
      </div>
    </MeProvider>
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
            <img src={wordmark} alt="" />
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
