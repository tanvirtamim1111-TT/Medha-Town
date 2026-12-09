import { useEffect, useRef, useState } from 'react';

import { store } from '../data';
import { shrinkImage } from '../data/image';
import { Button, useUi } from './kit';

// ছবি দেওয়ার বাক্স: ফাইল বেছে নেওয়া, টেনে আনা, বা স্ক্রিনশট কপি করে পেস্ট। তোলার আগে ছোট করা হয়।

export type Incoming = { file: Blob; n: number } | null;

export function Picture({
  label,
  path,
  folder,
  incoming,
  onChange,
}: {
  label: string;
  path: string | null;
  folder: string;
  /** বাইরে থেকে পাঠানো ছবি (যেমন প্রশ্নের ঘরে পেস্ট করা স্ক্রিনশট) */
  incoming?: Incoming;
  onChange: (path: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const { toast } = useUi();
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  });

  async function take(file: Blob | undefined | null) {
    if (!file) return;
    setBusy(true);
    try {
      const small = await shrinkImage(file);
      change.current(await store.uploadImage(small, folder));
    } catch (e) {
      toast(e instanceof Error ? e.message : 'ছবি তোলা যায়নি।', true);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (incoming) void take(incoming.file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  const picker = (
    <input
      ref={input}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      hidden
      onChange={(e) => {
        void take(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );

  if (path)
    return (
      <div className="pic pic-has">
        <img src={store.imageUrl(path)} alt={label} />
        <div className="pic-tools">
          <span className="pic-label">{label}</span>
          <Button kind="line" busy={busy} onClick={() => input.current?.click()}>
            বদলান
          </Button>
          <Button kind="quiet" disabled={busy} onClick={() => onChange(null)}>
            সরান
          </Button>
        </div>
        {picker}
      </div>
    );

  return (
    <div
      className={`pic ${over ? 'pic-over' : ''}`}
      tabIndex={0}
      aria-label={`${label}: এখানে ক্লিক করে Ctrl+V দিয়ে পেস্ট করুন`}
      onPaste={(e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'));
        if (file) {
          e.preventDefault();
          void take(file);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void take(e.dataTransfer.files[0]);
      }}>
      {busy ? (
        <span className="row">
          <span className="spin" aria-hidden /> ছবি তোলা হচ্ছে…
        </span>
      ) : (
        <>
          <Button kind="line" onClick={() => input.current?.click()}>
            + {label}
          </Button>
          <span className="pic-hint">বা টেনে আনুন, বা স্ক্রিনশট কপি করে এই বাক্সে ক্লিক করে Ctrl+V</span>
        </>
      )}
      {picker}
    </div>
  );
}
