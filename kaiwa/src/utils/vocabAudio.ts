import MAP from './vocabAudio.json';
import { DATA_BASE } from './dataBase';
import type { VocabWord } from '../types';

/**
 * Audio thật (mp3, giọng Keita) của từ vựng 3 khóa Kaiwa, nằm ở public/data/audio/kaiwa-tuvung/.
 * Dựng bằng scripts/tao-audio-tu-vung.py; `vocabAudio.json` ghi "<word>|<reading || word>" -> tên file.
 * Dùng thẻ <audio> nên chạy được trên mọi điện thoại (kể cả iPhone, nơi giọng đọc Web Speech im bặt).
 */
const TABLE = MAP as Record<string, string>;

/** Địa chỉ file audio của từ, hoặc null nếu từ chưa có file. */
export function vocabAudioUrl(v: Pick<VocabWord, 'word' | 'reading'>): string | null {
  const word = (v.word || '').trim();
  const file = TABLE[`${word}|${(v.reading || '').trim() || word}`];
  return file ? `${DATA_BASE}/data/audio/kaiwa-tuvung/${file}` : null;
}
