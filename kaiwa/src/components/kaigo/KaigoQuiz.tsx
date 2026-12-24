import { useState, type ReactNode } from 'react';
import PitchAccent from '../PitchAccent';
import { kaigoImg, makeQuiz, type KaigoWord } from './kaigoData';

const NO_TAP = { WebkitTapHighlightColor: 'transparent' } as const;

const LOOK = {
  idle: 'bg-white border-[#D3E4FC] hover:border-[#2F7DF6]',
  correct: 'bg-[#DDF7E8] border-[#3FA873]',
  wrong: 'bg-[#FFE3E6] border-[#EF6B7A]',
  dim: 'bg-white border-[#D3E4FC] opacity-45',
};

/** Luyện tập một bài từ vựng: mỗi lần một câu, xong thì hiện điểm. `after` = các nút đi tiếp ở màn kết quả. */
export default function KaigoQuiz({ items, pool, after }: { items: KaigoWord[]; pool: KaigoWord[]; after: ReactNode }) {
  const [quiz, setQuiz] = useState(() => makeQuiz(items, pool));
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<KaigoWord | null>(null);
  const [score, setScore] = useState(0);

  const again = () => {
    setQuiz(makeQuiz(items, pool));
    setAt(0);
    setChosen(null);
    setScore(0);
  };

  if (at >= quiz.length) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#D3E4FC] shadow-sm p-6 sm:p-8 text-center">
        <h2 className="text-2xl font-black text-[#1A2A54]">{score === quiz.length ? 'Đúng hết, giỏi quá!' : 'Hoàn thành!'}</h2>
        <p className="mt-3 text-5xl font-black text-[#2F7DF6] tabular-nums">{score}/{quiz.length}</p>
        <button type="button" onClick={again} style={NO_TAP} className="mt-6 w-full h-12 rounded-xl bg-[#E3EEFF] hover:bg-[#D3E4FC] font-bold text-[#2F7DF6] transition-colors">
          Làm lại
        </button>
        {after}
      </div>
    );
  }

  const q = quiz[at];
  const look = (o: KaigoWord) => LOOK[!chosen ? 'idle' : o === q.it ? 'correct' : o === chosen ? 'wrong' : 'dim'];
  const choose = (o: KaigoWord) => {
    if (chosen) return;
    setChosen(o);
    if (o === q.it) setScore((s) => s + 1);
  };
  const next = () => {
    setChosen(null);
    setAt(at + 1);
  };

  return (
    <div className="max-w-2xl mx-auto pb-32">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2.5 rounded-full bg-[#D3E4FC] overflow-hidden">
          <div className="h-full rounded-full bg-[#2F7DF6] transition-[width] duration-300" style={{ width: `${((at + (chosen ? 1 : 0)) / quiz.length) * 100}%` }} />
        </div>
        <span className="text-sm font-bold text-[#5B6B85] tabular-nums">{at + 1}/{quiz.length}</span>
      </div>

      <p className="mt-5 text-center text-sm font-bold text-[#5B6B85]">{q.type === 'hinh' ? 'Chọn hình đúng' : 'Từ này nghĩa là gì?'}</p>
      <div className="mt-3 mb-5 min-h-16 flex items-center justify-center">
        <PitchAccent segments={q.it.am} fontPx={30} className="flex-wrap justify-center font-bold text-[#1A2A54]" />
      </div>

      {q.type === 'hinh' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {q.options.map((o, i) => (
            <button key={o.img} type="button" onClick={() => choose(o)} aria-label={`Hình ${i + 1}`} data-kaigo-option style={NO_TAP} className={`h-36 sm:h-40 p-3 rounded-2xl border-2 shadow-sm transition-colors ${look(o)}`}>
              <img src={kaigoImg(o.img)} alt="" draggable={false} className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {q.options.map((o) => (
            <button key={o.img} type="button" onClick={() => choose(o)} data-kaigo-option style={NO_TAP} className={`min-h-14 px-4 py-3 rounded-2xl border-2 shadow-sm text-left text-base font-bold text-[#1A2A54] leading-snug transition-colors ${look(o)}`}>
              {o.vi}
            </button>
          ))}
        </div>
      )}

      {/* Đáp án + nút sang câu: ghim đáy màn hình cho vừa tay cầm điện thoại */}
      {chosen && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#D3E4FC] shadow-[0_-4px_12px_rgba(35,55,109,0.08)] pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-2xl mx-auto px-3.5 sm:px-6 py-3 flex items-center gap-3">
            <img src={kaigoImg(q.it.img)} alt="" className="w-14 h-14 shrink-0 object-contain" />
            <span className="flex-1 min-w-0" role="status">
              <span className={`block text-sm font-bold ${chosen === q.it ? 'text-[#2A8557]' : 'text-[#CF3F50]'}`}>{chosen === q.it ? 'Đúng rồi' : 'Chưa đúng, đáp án là'}</span>
              <span className="block font-bold text-[#1A2A54] leading-snug">{q.it.vi}</span>
            </span>
            <button type="button" onClick={next} data-kaigo-next style={NO_TAP} className="shrink-0 h-12 px-5 rounded-xl bg-[#2F7DF6] hover:bg-[#1E5FD9] font-bold text-white transition-colors">
              {at + 1 === quiz.length ? 'Kết quả' : 'Tiếp'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
