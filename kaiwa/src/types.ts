export interface VocabWord {
  id: string;
  word: string;
  sinoVietnamese: string;
  reading: string;
  meaning: string;
  exampleJapanese?: string;
  exampleVietnamese?: string;
  customCells?: string[];
  /**
   * @deprecated Không còn dùng - trước đây dùng để tra audio thu sẵn bằng 1
   * cách viết kanji KHÁC với `word` hiển thị. Từ khi mọi từ vựng chuyển
   * sang đọc bằng giọng máy trình duyệt (Web Speech API, xem playVocabAudio
   * trong LessonView.tsx - đọc thẳng `reading`/`word`, không còn tra audio
   * theo kanji nữa) thì field này không còn được code đọc tới. Giữ lại
   * trong type để không vỡ dữ liệu buổi học cũ trên Supabase còn field này.
   */
  targetKanji?: string;
  /**
   * @deprecated Không còn dùng - trước đây đánh dấu từ KHÔNG có audio thu
   * sẵn để hiển thị khác đi. Từ khi mọi từ vựng đều đọc bằng giọng máy
   * (playVocabAudio trong LessonView.tsx) thì mọi từ đều xử lý y hệt nhau,
   * field này không còn được code đọc tới. Giữ lại trong type để không vỡ
   * dữ liệu buổi học cũ trên Supabase còn field này.
   */
  noAudio?: boolean;
  isSeparator?: boolean;
  displayStt?: number;
}

/** 1 mẫu ngữ pháp trong "Danh sách ngữ pháp" của 1 buổi học (LessonView). */
export interface GrammarPoint {
  id: string;
  /** Cấu trúc ngữ pháp, vd "〜てもいいです". */
  pattern: string;
  /** Ý nghĩa/cách dùng, vd "Xin phép làm gì đó". */
  meaning: string;
  /** Ghi chú ngắn về cách dùng, hiện dưới ý nghĩa (vd "Dùng khi xin phép"). */
  note?: string;
  /** Các câu ví dụ, mỗi ví dụ 1 dòng (nối nhau bằng ký tự xuống dòng). */
  exampleJapanese?: string;
  /** Nghĩa tiếng Việt của từng ví dụ, cũng mỗi dòng 1 câu, cùng thứ tự. */
  exampleVietnamese?: string;
}

export interface Lesson {
  id: string;
  title: string;
  /** Danh sách từ vựng hiển thị trong trang chi tiết buổi học (LessonView). */
  vocabulary?: VocabWord[];
  /** Danh sách ngữ pháp hiển thị trong trang chi tiết buổi học (LessonView). */
  grammar?: GrammarPoint[];
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  lessons: Lesson[];
}
