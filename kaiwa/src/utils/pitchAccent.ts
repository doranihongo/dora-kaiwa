import DATA from './trongam.json';
import type { VocabWord } from '../types';

/**
 * TRỌNG ÂM từ vựng 3 khóa Kaiwa (giọng Tokyo) - dữ liệu + cách tính đường lên xuống giọng.
 * Dữ liệu `trongam.json` lấy từ dora-nihongo, dựng bằng scripts/tao-trong-am.js, khóa
 * "<word>|<reading || word>" của từ vựng. Giá trị: [kana, số] hoặc { c: [[kana, số], ...] } (cụm).
 * Số n = xuống giọng sau nhịp thứ n; 0 = đọc bằng phẳng.
 */
export type PitchSegment = [kana: string, accent: number];

type PitchEntry = [string, number] | { c: PitchSegment[] };
const TABLE = DATA as unknown as Record<string, PitchEntry>;

const SMALL_KANA = 'ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ';
const KANA_ONLY = /^[ぁ-ゖァ-ヺー]+$/;

/** Các đoạn cần vẽ của từ, hoặc null nếu chưa có dữ liệu. */
export function pitchOf(v: Pick<VocabWord, 'word' | 'reading'>): PitchSegment[] | null {
  const word = (v.word || '').trim();
  const entry = TABLE[`${word}|${(v.reading || '').trim() || word}`];
  if (!entry) return null;
  return Array.isArray(entry) ? [entry] : entry.c;
}

/** Từ viết toàn kana: chính chữ của từ đã là cách đọc. */
export const isKanaOnly = (word: string) => KANA_ONLY.test((word || '').trim());

/** Tách nhịp: きょ là 1 nhịp; っ, ん, ー mỗi chữ là 1 nhịp. */
function splitMorae(kana: string): string[] {
  const morae: string[] = [];
  for (const c of kana) {
    if (SMALL_KANA.includes(c) && morae.length) morae[morae.length - 1] += c;
    else morae.push(c);
  }
  return morae;
}

/** true = đọc cao. Phần tử CUỐI là trợ từ đi sau từ. */
function highLow(moraCount: number, n: number): boolean[] {
  return Array.from({ length: moraCount + 1 }, (_, index) => {
    const i = index + 1;
    if (n === 0) return i >= 2;
    if (n === 1) return i === 1;
    return i >= 2 && i <= n;
  });
}

/** Nối các điểm gấp khúc thành đường có góc bo tròn. */
function roundedPath(points: number[][], r: number): string {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const near = ([ax, ay]: number[]) => {
      const len = Math.hypot(ax - x, ay - y);
      const t = Math.min(r, len / 2) / len;
      return `${x + (ax - x) * t} ${y + (ay - y) * t}`;
    };
    d += ` L${near(points[i - 1])} Q${x} ${y} ${near(points[i + 1])}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last[0]} ${last[1]}`;
}

/** Chiều cao khung vẽ (chữ đặt đường chân ở y = 28) và cỡ chữ trong hệ toạ độ đó. */
export const PITCH_BOX_H = 42;
export const PITCH_FONT = 19;

export interface PitchShape {
  width: number;
  chars: { m: string; x: number }[];
  d: string;
}

/**
 * MỘT đường liền: chạy TRÊN chữ khi đọc cao, DƯỚI chữ khi đọc thấp. Cuối từ đường bẻ lên/xuống
 * nếu trợ từ đi sau đổi độ cao (nhờ vậy phân biệt Bằng với Cao cuối). `inCluster` = đoạn nằm
 * trong cụm nhiều đoạn: chỉ giữ nét bẻ XUỐNG, không bẻ lên.
 */
export function pitchShape(kana: string, n: number, inCluster = false): PitchShape {
  const morae = splitMorae(kana);
  const high = highLow(morae.length, n);
  const y = (isHigh: boolean) => (isHigh ? 5 : 37);
  let x = 4;
  const points: number[][] = [[x, y(high[0])]];
  const chars = morae.map((m, i) => {
    if (i && high[i] !== high[i - 1]) points.push([x, y(high[i - 1])], [x, y(high[i])]);
    const w = m.length > 1 ? 48 : 30;
    const o = { m, x: x + w / 2 };
    x += w;
    return o;
  });
  const end = high[morae.length - 1];
  points.push([x, y(end)]);
  if (high[morae.length] !== end && (end || !inCluster)) points.push([x, y(high[morae.length])]);
  return { width: x + 4, chars, d: roundedPath(points, 7) };
}
