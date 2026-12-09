import { store, type Role, type Table } from '../data';
import { Badge, Button, Empty, Loading, useAction, useLoad, useUi, when } from './kit';

// ট্র্যাশ: মুছে ফেলা জিনিস। ফেরত আনা যায়; চিরতরে মুছতে পারেন শুধু মালিক।

const KIND: Record<Table, string> = { chapters: 'অধ্যায়', qas: 'প্রশ্ন', decks: 'পাঠ' };

export function Trash({ role }: { role: Role }) {
  const list = useLoad(() => store.trashed(), []);
  const { busy, run } = useAction();
  const { confirm } = useUi();

  async function purge(table: Table, id: string, label: string) {
    const yes = await confirm({
      title: 'চিরতরে মুছবেন?',
      body: `"${label}" আর কখনো ফেরত আনা যাবে না।${table === 'chapters' ? ' এই অধ্যায়ের সব প্রশ্নও মুছে যাবে।' : ''}`,
      yes: 'চিরতরে মুছে ফেলো',
      danger: true,
    });
    if (yes && (await run(() => store.purge(table, id), 'চিরতরে মুছে ফেলা হয়েছে'))) list.reload();
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>ট্র্যাশ</h2>
          <p className="muted">ট্র্যাশের কিছুই অ্যাপে দেখায় না। ফেরত আনলে আবার দেখাবে।</p>
        </div>
      </div>
      {list.error ? <p className="error">{list.error}</p> : null}
      {!list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty title="ট্র্যাশ খালি।" />
      ) : (
        <ul className="list">
          {list.data.map((t) => (
            <li key={`${t.table}-${t.id}`} className="item item-static">
              <span className="item-main">
                <span className="row">
                  <Badge>{KIND[t.table]}</Badge>
                  <strong>{t.label}</strong>
                </span>
                <span className="muted">
                  {t.where} · মোছা হয়েছে {when(t.deleted_at)}
                </span>
              </span>
              <span className="row">
                <Button kind="line" busy={busy} onClick={() => void run(() => store.restore(t.table, t.id), 'ফেরত আনা হয়েছে').then((ok) => ok && list.reload())}>
                  ফেরত আনুন
                </Button>
                {role === 'owner' ? (
                  <Button kind="danger" busy={busy} onClick={() => void purge(t.table, t.id, t.label)}>
                    চিরতরে মুছুন
                  </Button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
