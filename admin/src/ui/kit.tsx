import { cloneElement, createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';

import { bnDigits } from '../data/fields';
import type { Me } from '../data/types';

// প্যানেলের ছোট ছোট অংশ: বাটন, ঘর, পপ-আপ, নিশ্চিত করার প্রশ্ন, ছোট খবর।

export { bnDigits };

/** কে ঢুকেছেন: মালিক না সম্পাদক */
const MeContext = createContext<Me>({ id: '', email: '', role: 'none' });
export const MeProvider = MeContext.Provider;
export const useMe = () => useContext(MeContext);

export function Button({
  children,
  kind = 'primary',
  busy,
  ...rest
}: { kind?: 'primary' | 'quiet' | 'danger' | 'line'; busy?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} className={`btn btn-${kind} ${rest.className ?? ''}`} disabled={busy || rest.disabled}>
      {busy ? <span className="spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

/** ঘরের নাম আর ঘর জোড়া লাগানো; ছোট সাহায্য-লেখা নামের অংশ হয় না, বর্ণনা হয় */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactElement<{ id?: string; 'aria-describedby'?: string }> }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {cloneElement(children, { id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint ? (
        <span className="field-hint" id={`${id}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function Badge({ tone = 'plain', children }: { tone?: 'plain' | 'good' | 'warn' | 'bad'; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {children}
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading">
      <span className="spin" aria-hidden /> লোড হচ্ছে…
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  // onClose প্রতিবার নতুন হলেও খোলার সময় একবারই প্রথম ঘরে যায়; নইলে লেখার মাঝে কার্সর লাফায়
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    box.current?.querySelector<HTMLElement>('input, textarea, select')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="x" aria-label="বন্ধ করুন" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ছোট খবর আর "নিশ্চিত?" প্রশ্ন, পুরো প্যানেলে একটাই
type Ask = { title: string; body: string; yes: string; danger?: boolean; resolve: (ok: boolean) => void };
type Ui = { toast: (text: string, bad?: boolean) => void; confirm: (a: Omit<Ask, 'resolve'>) => Promise<boolean> };
const UiContext = createContext<Ui>({ toast: () => {}, confirm: async () => false });
export const useUi = () => useContext(UiContext);

export function UiProvider({ children }: { children: ReactNode }) {
  const [note, setNote] = useState<{ text: string; bad?: boolean; n: number } | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const toast = useCallback((text: string, bad?: boolean) => setNote({ text, bad, n: Date.now() }), []);
  const confirm = useCallback((a: Omit<Ask, 'resolve'>) => new Promise<boolean>((resolve) => setAsk({ ...a, resolve })), []);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), note.bad ? 6000 : 2600);
    return () => clearTimeout(t);
  }, [note]);
  const answer = (ok: boolean) => {
    ask?.resolve(ok);
    setAsk(null);
  };
  return (
    <UiContext.Provider value={{ toast, confirm }}>
      {children}
      {note ? (
        <div className={`toast ${note.bad ? 'toast-bad' : ''}`} role="status" key={note.n}>
          {note.text}
        </div>
      ) : null}
      {ask ? (
        <Modal title={ask.title} onClose={() => answer(false)}>
          <p className="ask-body">{ask.body}</p>
          <div className="row-end">
            <Button kind="line" onClick={() => answer(false)}>
              না, থাক
            </Button>
            <Button kind={ask.danger ? 'danger' : 'primary'} onClick={() => answer(true)}>
              {ask.yes}
            </Button>
          </div>
        </Modal>
      ) : null}
    </UiContext.Provider>
  );
}

/** কোনো কাজ চালায়: চলার সময় busy, ভুল হলে লাল খবর, ঠিক হলে সবুজ খবর */
export function useAction() {
  const { toast } = useUi();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async (job: () => Promise<unknown>, done?: string): Promise<boolean> => {
      setBusy(true);
      try {
        await job();
        if (done) toast(done);
        return true;
      } catch (e) {
        toast(e instanceof Error ? e.message : 'কিছু একটা ভুল হয়েছে।', true);
        return false;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );
  return { busy, run };
}

/** তালিকা লোড করে; reload() ডাকলে আবার আনে */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setError(null);
    load().then(
      (d) => live && setData(d),
      (e: unknown) => live && setError(e instanceof Error ? e.message : 'লোড করা যায়নি।'),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { data, error, reload: () => setTick((t) => t + 1) };
}

export function when(iso: string): string {
  const d = new Date(iso);
  return bnDigits(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);
}
