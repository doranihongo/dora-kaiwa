import { useState } from 'react';
import PitchAccent from '../PitchAccent';
import { kaigoImg, type KaigoWord } from './kaigoData';

const NO_TAP = { WebkitTapHighlightColor: 'transparent' } as const;
const FACE = 'absolute inset-0 flex flex-col items-center justify-center rounded-2xl border shadow-sm px-2 sm:px-3 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

/** Thẻ lật: mặt trước hình + kana, mặt sau trọng âm + nghĩa. */
function WordCard({ word, open, onToggle }: { word: KaigoWord; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={open}
      aria-label={open ? `${word.kana}: ${word.vi}` : word.kana}
      data-kaigo-word
      style={NO_TAP}
      className="block w-full h-44 sm:h-52 [perspective:900px]"
    >
      <span className={`relative block w-full h-full transition-transform duration-300 [transform-style:preserve-3d] ${open ? '[transform:rotateY(180deg)]' : ''}`}>
        <span className={`${FACE} gap-2 bg-white border-[#D3E4FC]`}>
          <img src={kaigoImg(word.img)} alt="" loading="lazy" decoding="async" draggable={false} className="h-24 sm:h-32 w-full object-contain" />
          <span className="font-jp font-bold text-[#1A2A54] text-base sm:text-xl leading-tight text-center break-all">{word.kana}</span>
        </span>
        <span className={`${FACE} gap-3 bg-[#FFF6FA] border-[#FFCFE1] [transform:rotateY(180deg)]`}>
          <PitchAccent segments={word.am} fontPx={20} className="flex-wrap justify-center font-bold text-[#1A2A54]" />
          <span className="text-[15px] sm:text-lg font-bold text-[#1A2A54] leading-snug text-center text-balance">{word.vi}</span>
        </span>
      </span>
    </button>
  );
}

export default function KaigoWords({ items }: { items: KaigoWord[] }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const allOpen = open.size === items.length;
  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <>
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="text-sm font-semibold text-[#5B6B85]">Bấm vào thẻ để xem nghĩa</p>
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(items.map((w) => w.img)))}
          style={NO_TAP}
          className="shrink-0 h-10 px-4 rounded-full bg-[#E3EEFF] hover:bg-[#D3E4FC] text-sm font-bold text-[#2F7DF6] transition-colors"
        >
          {allOpen ? 'Úp tất cả' : 'Lật tất cả'}
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {items.map((w) => <WordCard key={w.img} word={w} open={open.has(w.img)} onToggle={() => toggle(w.img)} />)}
      </div>
    </>
  );
}
