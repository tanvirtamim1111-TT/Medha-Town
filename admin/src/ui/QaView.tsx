import { boardName, bnDigits, kindName, OPTION_MARKS, PARTS, store, type Qa } from '../data';

// একটা প্রশ্ন পুরোটা দেখানো: লেখার সময় পাশে, আর যাচাইয়ের পাতায়।

export type Shown = Pick<Qa, 'no' | 'kind' | 'q' | 'a' | 'q_image' | 'a_image' | 'parts' | 'options' | 'correct' | 'board' | 'year'>;

const Missing = ({ children }: { children: string }) => <em className="qv-missing">{children}</em>;

export function BoardTag({ board, year }: { board: string | null; year: number | null }) {
  if (!board && !year) return null;
  return <span className="qv-board">{[boardName(board), year ? bnDigits(year) : ''].filter(Boolean).join(' ')}</span>;
}

export function QaView({ qa }: { qa: Shown }) {
  const img = (path: string | null, alt: string) => (path ? <img className="qv-img" src={store.imageUrl(path)} alt={alt} loading="lazy" /> : null);
  return (
    <article className="qv">
      <header className="qv-head">
        <span className="qv-kind">
          {kindName(qa.kind)} {qa.no ? bnDigits(qa.no) : ''}
        </span>
        <BoardTag board={qa.board} year={qa.year} />
      </header>

      {qa.q ? <p className="qv-text">{qa.q}</p> : qa.q_image ? null : <Missing>{qa.kind === 'creative' ? 'উদ্দীপক নেই' : 'প্রশ্ন নেই'}</Missing>}
      {img(qa.q_image, 'প্রশ্নের ছবি')}

      {qa.kind === 'creative' ? (
        <ol className="qv-parts">
          {PARTS.map((p, i) => {
            const part = qa.parts?.[i];
            return (
              <li key={p.mark}>
                <p className="qv-part-q">
                  <b>{p.mark}.</b> <span>{part?.q || <Missing>প্রশ্ন নেই</Missing>}</span>
                  <span className="qv-score">{bnDigits(p.score)}</span>
                </p>
                <div className="qv-answer">{part?.a ? <p className="qv-text">{part.a}</p> : <Missing>উত্তর নেই</Missing>}</div>
              </li>
            );
          })}
        </ol>
      ) : null}

      {qa.kind === 'mcq' ? (
        <ol className="qv-options">
          {OPTION_MARKS.map((m, i) => (
            <li key={m} className={qa.correct === i ? 'qv-correct' : ''}>
              <b>{m}</b>
              <span>{qa.options?.[i] || <Missing>ফাঁকা</Missing>}</span>
              {qa.correct === i ? <span className="qv-tick">✓ সঠিক</span> : null}
            </li>
          ))}
        </ol>
      ) : null}

      {qa.kind === 'creative' ? (
        img(qa.a_image, 'উত্তরের ছবি')
      ) : qa.a || qa.a_image ? (
        <div className="qv-answer">
          <span className="qv-label">{qa.kind === 'mcq' ? 'ব্যাখ্যা' : 'উত্তর'}</span>
          {qa.a ? <p className="qv-text">{qa.a}</p> : null}
          {img(qa.a_image, 'উত্তরের ছবি')}
        </div>
      ) : qa.kind === 'mcq' ? null : (
        <div className="qv-answer">
          <Missing>উত্তর নেই</Missing>
        </div>
      )}
    </article>
  );
}
