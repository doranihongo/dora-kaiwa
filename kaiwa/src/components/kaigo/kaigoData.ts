import { DATA_BASE } from '../../utils/dataBase';
import type { PitchSegment } from '../../utils/pitchAccent';

// Dữ liệu + hình "Tiếng Nhật Kaigo": public/data/kaigo/ - CHÉP NGUYÊN từ holy-data/ của dora-nihongo (data.json + img/*.svg).
// Bên đó sửa nội dung thì chép đè lại 2 thứ này là xong, không phải sửa mã.
const BASE = `${DATA_BASE}/data/kaigo`;
export const kaigoImg = (key: string) => `${BASE}/img/${key}.svg`;

export interface KaigoWord {
  img: string;
  kana: string;
  vi: string;
  am: PitchSegment[];
  /** hình có sẵn chữ -> không dùng để hỏi "chọn hình đúng" */
  chu?: unknown;
}
/** who = mã người nói trong `vai`; '#' = dòng tả hành động */
export interface KaigoLine { who: string; ja: string; vi: string; a: string }
/** null = ngắt đoạn trong cùng một tình huống */
export interface KaigoScene { vi: string; img: string; lines: (KaigoLine | null)[] }
export interface KaigoSection { id: string; kind: 'tu' | 'thoai'; vi: string; items?: KaigoWord[]; scenes?: KaigoScene[] }
export interface KaigoChapter { so: number; vi: string; sections: KaigoSection[] }
export interface KaigoSpeaker { vi: string; nv: boolean }
export interface KaigoData {
  vai: Record<string, KaigoSpeaker>;
  parts: { vi: string; chapters: KaigoChapter[] }[];
}

/** Một bài kèm chỗ của nó trong mục lục */
export interface KaigoLesson extends KaigoSection { part: number; chapter: string }

export const flatLessons = (data: KaigoData): KaigoLesson[] =>
  data.parts.flatMap((p, part) => p.chapters.flatMap((c) => c.sections.map((s) => ({ ...s, part, chapter: c.vi }))));

let pending: Promise<KaigoData> | null = null;
export function loadKaigo(): Promise<KaigoData> {
  pending ??= fetch(`${BASE}/data.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      pending = null; // lần sau tải lại
      throw e;
    });
  return pending;
}

/** "Đi bằng xe lăn (từ phòng đến nhà ăn)" -> ["Đi bằng xe lăn", "từ phòng đến nhà ăn"] */
export function splitPlace(t: string): [string, string] {
  const m = /^(.*?)\s*\((.*)\)$/.exec(t);
  return m && m[1] ? [m[1], m[2]] : [t, ''];
}

// ----- LUYỆN TẬP (như dora-nihongo/src/holy/deck.js, nhưng hỏi hết từ chứ không dừng ở 10 câu) -----
export interface KaigoQuestion { it: KaigoWord; type: 'hinh' | 'nghia'; options: KaigoWord[] }

function shuffle<T>(list: T[]): T[] {
  const b = [...list];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Hỏi hết mọi từ trong bài, mỗi từ một câu, thứ tự ngẫu nhiên: nửa đầu "từ -> hình", nửa sau "từ -> nghĩa"; phương án nhiễu ưu tiên lấy trong cùng bài. */
export function makeQuiz(items: KaigoWord[], pool: KaigoWord[]): KaigoQuestion[] {
  const picked = shuffle(items);
  const byImg = picked.filter((it) => !it.chu).slice(0, Math.ceil(picked.length / 2));
  const ordered = [...byImg, ...picked.filter((it) => !byImg.includes(it))];
  const own = new Set(items.map((x) => x.img));
  return ordered.map((it, i) => {
    const others = shuffle(pool.filter((x) => x.img !== it.img && x.vi !== it.vi));
    const wrong: KaigoWord[] = [];
    for (const x of [...others.filter((o) => own.has(o.img)), ...others.filter((o) => !own.has(o.img))]) {
      if (wrong.length === 3) break;
      if (!wrong.some((w) => w.img === x.img || w.vi === x.vi)) wrong.push(x);
    }
    return { it, type: i < byImg.length ? 'hinh' : 'nghia', options: shuffle([it, ...wrong]) };
  });
}
