import { bnDigits, LEVELS, store, subjectsFor, type StatRow, type TeamStat } from '../data';
import { Loading, useLoad, useMe } from './kit';

// হিসাব: কোন শ্রেণির কোন বিষয়ে কতটা কাজ হলো, আর দলের কে কতটা তুললেন।

const ROLE = { owner: 'মালিক', editor: 'সম্পাদক' } as const;
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

function Bar({ part, whole }: { part: number; whole: number }) {
  const p = pct(part, whole);
  return (
    <span className="bar" title={`${bnDigits(part)} / ${bnDigits(whole)}`}>
      <span className="bar-fill" style={{ width: `${p}%` }} />
      <span className="bar-text">{whole ? `${bnDigits(p)}%` : '—'}</span>
    </span>
  );
}

function Tile({ n, label, tone }: { n: number; label: string; tone?: 'good' | 'warn' | 'bad' }) {
  return (
    <div className={`tile ${tone ? `tile-${tone}` : ''}`}>
      <span className="tile-n">{bnDigits(n)}</span>
      <span className="tile-label">{label}</span>
    </div>
  );
}

function Team({ rows }: { rows: TeamStat[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>সদস্য</th>
            <th>আজ</th>
            <th>৭ দিনে</th>
            <th>মোট</th>
            <th>যাচাই হয়েছে</th>
            <th>ফেরত এসেছে</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.user_id}>
              <td>
                {r.email} <span className="muted">({ROLE[r.role]})</span>
              </td>
              <td>{bnDigits(r.today)}</td>
              <td>{bnDigits(r.week)}</td>
              <td>{bnDigits(r.total)}</td>
              <td>{bnDigits(r.verified)}</td>
              <td className={r.returned ? 'cell-bad' : ''}>{bnDigits(r.returned)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Progress() {
  const owner = useMe().role === 'owner';
  const stats = useLoad(() => store.stats(), []);
  const team = useLoad(() => store.teamStats(), []);

  if (stats.error || team.error) return <p className="error">{stats.error ?? team.error}</p>;
  if (!stats.data || !team.data) return <Loading />;

  const rows = stats.data;
  const sum = (k: keyof Omit<StatRow, 'level' | 'subject_id'>) => rows.reduce((n, r) => n + r[k], 0);
  const questions = sum('questions');
  const verified = sum('verified');
  const returned = sum('returned');
  const find = (level: string, subject: string) => rows.find((r) => r.level === level && r.subject_id === subject);

  return (
    <div className="stack">
      <section className="panel">
        <h2>সব মিলিয়ে</h2>
        <div className="tiles">
          <Tile n={questions} label="প্রশ্ন" />
          <Tile n={verified} label="যাচাই করা (অ্যাপে আছে)" tone="good" />
          <Tile n={questions - verified - returned} label="যাচাইয়ের অপেক্ষায়" tone="warn" />
          <Tile n={returned} label="ফেরত পাঠানো" tone="bad" />
          <Tile n={sum('chapters')} label="অধ্যায়" />
          <Tile n={sum('lessons')} label="ছোটদের পাঠ" />
        </div>
      </section>

      <section className="panel">
        <h2>{owner ? 'দলের কাজ' : 'আপনার কাজ'}</h2>
        <p className="muted">কে কয়টা প্রশ্ন তুলেছেন (ট্র্যাশে পাঠানোগুলো বাদে)। "আজ" মানে বাংলাদেশ সময়ে আজ।</p>
        <Team rows={team.data} />
      </section>

      <section className="panel">
        <h2>শ্রেণি আর বিষয় অনুযায়ী</h2>
        {LEVELS.map((l) => {
          const subjects = subjectsFor(l.id);
          const mine = rows.filter((r) => r.level === l.id);
          const q = mine.reduce((n, r) => n + r.questions, 0);
          const v = mine.reduce((n, r) => n + r.verified, 0);
          const lessons = mine.reduce((n, r) => n + r.lessons, 0);
          const started = mine.filter((r) => r.chapters || r.lessons).length;
          return (
            <details key={l.id} className="level-block" open={started > 0}>
              <summary>
                <strong>{l.name} শ্রেণি</strong>
                <span className="muted">
                  {' '}
                  · {bnDigits(started)}/{bnDigits(subjects.length)} বিষয়ে শুরু
                  {q ? ` · ${bnDigits(q)}টি প্রশ্ন, ${bnDigits(pct(v, q))}% যাচাই` : ''}
                  {lessons ? ` · ${bnDigits(lessons)}টি পাঠ` : ''}
                </span>
              </summary>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>বিষয়</th>
                      <th>অধ্যায়/পাঠ</th>
                      <th>অনুশীলনী</th>
                      <th>সংক্ষিপ্ত</th>
                      <th>সৃজনশীল</th>
                      <th>বহুনির্বাচনি</th>
                      <th>যাচাই</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s) => {
                      const r = find(l.id, s.id);
                      const empty = !r || (!r.chapters && !r.lessons);
                      return (
                        <tr key={s.id} className={empty ? 'row-dim' : ''}>
                          <td>{s.name}</td>
                          {s.kidCards ? (
                            <>
                              <td>{r?.lessons ? `${bnDigits(r.lessons)}টি পাঠ` : 'শুরু হয়নি'}</td>
                              <td colSpan={4} />
                              <td>
                                <Bar part={r?.lessons_verified ?? 0} whole={r?.lessons ?? 0} />
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{r?.chapters ? `${bnDigits(r.chapters)}টি অধ্যায়` : 'শুরু হয়নি'}</td>
                              <td>{bnDigits(r?.exercise ?? 0)}</td>
                              <td>{bnDigits(r?.short ?? 0)}</td>
                              <td>{bnDigits(r?.creative ?? 0)}</td>
                              <td>{bnDigits(r?.mcq ?? 0)}</td>
                              <td>
                                <Bar part={r?.verified ?? 0} whole={r?.questions ?? 0} />
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}
