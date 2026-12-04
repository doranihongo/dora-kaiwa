import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, BookOpen, Languages, ListChecks, ChevronDown, Layers, Volume2 } from 'lucide-react';
import { useCourses } from '../CoursesContext';
import FlashcardModal from './FlashcardModal';
import PitchAccent from './PitchAccent';
import { pitchOf, isKanaOnly } from '../utils/pitchAccent';
import { vocabAudioUrl } from '../utils/vocabAudio';
import type { VocabWord, GrammarPoint } from '../types';

/**
 * Từ vựng phát bằng FILE audio thật (giọng Keita, xem utils/vocabAudio.ts) nên chạy
 * được trên mọi điện thoại. Giọng đọc máy (Web Speech API) chỉ còn là đường dự phòng
 * cho từ chưa có file, và KHÔNG dùng trên iOS: giọng máy đọc im bặt hoàn toàn trên
 * iPhone thật dù đã sửa 2 lỗi WebKit đã biết (utterance bị garbage-collect,
 * cancel()+speak() cùng tick) - nhiều khả năng do máy chưa có giọng đọc tiếng Nhật
 * cài sẵn (khác Android/desktop luôn có giọng mặc định). Từ chưa có file trên iOS
 * thì ẩn loa thay vì để bấm không có phản hồi gì.
 * navigator.platform === 'MacIntel' + maxTouchPoints > 1: bắt luôn iPadOS
 * (báo User-Agent giống macOS nhưng có cảm ứng, xem thêm ở nhiều nguồn về
 * cách phát hiện iPad trên iPadOS 13+).
 */
const IS_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * Trang chi tiết 1 buổi học: chỉ có 2 phần - Từ vựng và Ngữ pháp (accordion),
 * kèm nút Flashcard để ôn từ vựng. Nội dung đồng bộ từ lộ trình của web dạy học
 * mới (dora-nihongo), lưu ở cột vocabulary/grammar của bảng kaiwa_lessons.
 */
export default function LessonView({ courseId, lessonId, onBack, onHome }: {
  courseId: string,
  lessonId: string,
  onBack: () => void,
  onHome: () => void,
}) {
  const { courses, loadedCourseDetails, detailsLoading } = useCourses();
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  // "NỘI DUNG BUỔI HỌC": Từ vựng/Ngữ pháp thu gọn mặc định, bấm tiêu đề mới
  // trượt ra danh sách - chỉ 1 mục mở tại 1 thời điểm (bố cục/hành vi giống
  // hệt khối "NỘI DUNG BUỔI HỌC" Kanji/Từ vựng của dự án "Xóa mù Kanji").
  const [activeContentTab, setActiveContentTab] = useState<'vocab' | 'grammar' | null>(null);
  // true = đang mở flashcard ôn từ vựng (logic/giao diện y hệt FlashcardModal
  // của dự án "Xóa mù Kanji", xem kaiwa/src/components/FlashcardModal.tsx)
  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  // id của từ đang phát (để hiện icon loa nhấp nháy đúng thẻ), null = không phát.
  const [playingVocabId, setPlayingVocabId] = useState<string | null>(null);
  // Giữ tham chiếu sống tới utterance đang phát - Safari/iOS có bug nổi
  // tiếng: KHÔNG tự giữ nội bộ utterance như trình duyệt khác, nếu không
  // có biến nào tham chiếu tới nó thì bị garbage-collect giữa chừng, giọng
  // đọc im bặt mà không báo lỗi gì (đây là nguyên nhân "bấm không ra
  // tiếng" trên iPhone dù Android/desktop vẫn phát bình thường).
  const ttsUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  // setTimeout đang chờ gọi speak() (xem lý do bên dưới) - cần huỷ nếu bấm
  // dừng/bấm từ khác trước khi kịp chạy, không thì nó vẫn phát dù đã bấm
  // dừng.
  const ttsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Một thẻ <audio> dùng chung cho cả danh sách: tạo ngay trong lượt bấm đầu tiên rồi dùng lại,
  // iOS chỉ cho phát khi có thao tác chạm và cho phép đổi `src` rồi phát tiếp trên cùng thẻ.
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopVocabAudio = () => {
    if (ttsTimeoutRef.current !== null) {
      clearTimeout(ttsTimeoutRef.current);
      ttsTimeoutRef.current = null;
    }
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
  };

  // Từ nghe được khi có file audio, hoặc (ngoài iOS) có giọng đọc máy để dự phòng.
  const canPlayVocab = (v: VocabWord) =>
    Boolean(vocabAudioUrl(v)) || (!IS_IOS && Boolean(window.speechSynthesis));

  const playVocabAudio = (v: VocabWord) => {
    const url = vocabAudioUrl(v);
    if (!url && !canPlayVocab(v)) return;
    // Bấm lại đúng thẻ đang phát -> dừng luôn (toggle).
    if (playingVocabId === v.id) {
      stopVocabAudio();
      setPlayingVocabId(null);
      return;
    }
    stopVocabAudio();

    if (url) {
      const audio = audioRef.current ?? (audioRef.current = new Audio());
      const done = () => setPlayingVocabId((cur) => (cur === v.id ? null : cur));
      audio.onended = done;
      audio.onerror = done;
      audio.src = url;
      setPlayingVocabId(v.id);
      audio.play().catch(done);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(v.reading || v.word);
    utterance.lang = 'ja-JP';
    ttsUtteranceRef.current = utterance;
    utterance.onend = () => setPlayingVocabId((cur) => (cur === v.id ? null : cur));
    utterance.onerror = () => setPlayingVocabId((cur) => (cur === v.id ? null : cur));

    setPlayingVocabId(v.id);
    // setTimeout(0): gọi speak() NGAY sau cancel() trong cùng 1 tick đôi khi
    // bị chính cancel() "nuốt" mất trên Safari/iOS (cancel() xử lý bất đồng
    // bộ nội bộ) - đẩy speak() sang tick kế tiếp để tránh bị nuốt, vẫn nằm
    // trong cùng 1 lượt xử lý sự kiện bấm nên không phá quy tắc "phải gọi
    // trong user-gesture" của iOS.
    ttsTimeoutRef.current = setTimeout(() => {
      ttsTimeoutRef.current = null;
      window.speechSynthesis.speak(utterance);
    }, 0);
  };

  // Dừng giọng đọc đang phát khi rời trang buổi học.
  useEffect(() => {
    return () => {
      stopVocabAudio();
    };
  }, []);

  const course = courses.find(
    c => String(c.id).trim().normalize('NFC') === String(courseId).trim().normalize('NFC')
  );

  const lessons = loadedCourseDetails?.courseId === courseId ? loadedCourseDetails.lessons : [];

  const lesson = lessons.find(
    (l: any) => String(l.id).trim().normalize('NFC') === String(lessonId).trim().normalize('NFC')
  );

  const vocabulary: VocabWord[] = lesson?.vocabulary || [];
  const grammar: GrammarPoint[] = lesson?.grammar || [];

  const toggleContentTab = (tab: 'vocab' | 'grammar') => {
    setActiveContentTab((prev) => (prev === tab ? null : tab));
  };

  // Furigana cho phần ngữ pháp: gõ "[漢字](かんじ)" trong `pattern`/`exampleJapanese`
  // (giống cú pháp dùng ở KaiwaModal.tsx renderFurigana) sẽ hiện thành <ruby>/<rt>.
  const renderFurigana = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
    return parts.map((part, index) => {
      const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (match) {
        return (
          <ruby key={index} className="leading-loose">
            {match[1]}
            <rt className="text-[0.6em] text-[#2F7DF6] font-semibold select-none"><span className="inline-block -translate-y-0.5">{match[2]}</span></rt>
          </ruby>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  if (detailsLoading) {
    return (
      <div className="flex justify-center items-center p-12 min-h-screen">
        <div className="w-10 h-10 border-4 border-[#2F7DF6] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    // min-h-full shrink-0 (không phải h-full) - cùng lý do như
    // CourseDetail.tsx: tránh nav sticky bị "hết chỗ bám" và biến mất khi
    // cuộn qua khỏi 1 màn hình, vì div này là con flex trực tiếp của
    // #lesson-view-container (App.tsx, overflow-y-auto + flex flex-col).
    // Đi kèm flex-auto (không phải flex-1) ở <main> bên dưới.
    <div className="flex flex-col font-sans h-full min-h-0">
      {/* Header Navigation */}
      {/* Thanh đầu sáng - y hệt InnerNav của web Phá Đảo Tiếng Nhật: nút "<" tròn (về trang khóa học)
          + tên trang quay về (tên khóa) + nút TRANG CHỦ viên thuốc. */}
      <nav className="flex-shrink-0 bg-[#F0F6FF] border-b border-[#D3E4FC] z-50" style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16 gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={onBack}
                aria-label="Quay lại khóa học"
                style={{ WebkitTapHighlightColor: 'transparent' }}
                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-[#E3EEFF] hover:bg-[#D3E4FC] text-[#2F7DF6] transition-colors outline-none"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={3} />
              </button>
              <span className="text-base sm:text-lg font-black text-[#1A2A54] uppercase truncate">{course?.title || 'Khóa học'}</span>
            </div>
            <button
              onClick={() => setShowExitConfirm(true)}
              style={{ WebkitTapHighlightColor: 'transparent' }}
              className="inline-flex items-center px-4 h-10 bg-[#DCEAFE] hover:bg-[#BFDBFE] active:scale-95 transition-all rounded-full text-sm font-bold text-[#2F7DF6] shadow-sm flex-shrink-0 whitespace-nowrap"
            >
              TRANG CHỦ
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      {/* Không tự cuộn riêng - để #lesson-view-container (bọc ngoài, xem
          App.tsx) là nơi DUY NHẤT cuộn, cuộn toàn trang thay vì chỉ cuộn
          mỗi vùng main này. flex-auto (không phải flex-1): flex-basis auto
          để chiều cao nội dung thật của main truyền lên được div cha ở
          trên (chứa nav sticky) - xem comment ở div cha. */}
      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar">
      <main className="max-w-4xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 flex flex-col gap-5 sm:gap-6">
        <div className="bg-white p-5 md:p-8 rounded-2xl border border-[#D3E4FC] shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-[#2F7DF6]">
            <BookOpen className="w-5 h-5" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">{course?.title || 'Khóa học'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase leading-tight text-[#1A2A54] break-words">{lesson?.title || 'Buổi học'}</h1>
        </div>

        {/* NỘI DUNG BUỔI HỌC: Từ vựng/Ngữ pháp - accordion, bấm tiêu đề mới trượt
            ra danh sách, chỉ 1 mục mở tại 1 thời điểm (bố cục giống khối "NỘI
            DUNG BUỔI HỌC" Kanji/Từ vựng của dự án "Xóa mù Kanji"). */}
        {/* shrink-0: main là flex-col cao giới hạn (overflow-y-auto) - item có
            overflow-hidden mặc nhiên có kích thước tối thiểu = 0 theo spec flexbox,
            nên bị flex co bóp nhỏ lại thay vì tràn ra cho main cuộn, nếu không có
            shrink-0 chặn co. */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 md:p-6 border border-[#D3E4FC] shadow-sm shrink-0">
          <h2 className="text-[#1A2A54] font-black mb-4 flex items-center gap-2 text-base md:text-lg uppercase tracking-wide">
            <BookOpen className="w-5 h-5 text-[#2F7DF6]" />
            Nội dung buổi học
          </h2>

          <div className="flex flex-col gap-3">
            {/* Từ vựng */}
            <div className={`rounded-2xl overflow-hidden border bg-white transition-all duration-300 ${activeContentTab === 'vocab' ? 'border-[#2F7DF6]/60 shadow-md' : 'border-[#D3E4FC] hover:border-[#B6D0F7]'}`}>
              <button
                onClick={() => toggleContentTab('vocab')}
                className={`w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 font-bold transition-all duration-300 ${activeContentTab === 'vocab' ? 'bg-[#2F7DF6] text-white' : 'bg-white text-[#1A2A54] hover:bg-[#E3EEFF]'}`}
                aria-expanded={activeContentTab === 'vocab'}
              >
                <span className="flex items-center gap-2 uppercase tracking-wide text-sm">
                  <Languages className="w-4 h-4 shrink-0" />
                  Từ vựng
                  <span className="text-[11px] font-semibold opacity-70 normal-case">({vocabulary.length})</span>
                </span>
                <ChevronDown className={`w-5 h-5 shrink-0 transition-transform duration-300 ${activeContentTab === 'vocab' ? 'rotate-180' : ''}`} />
              </button>

              <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${activeContentTab === 'vocab' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  {vocabulary.length > 0 ? (
                    <div className="p-3 sm:p-4 bg-[#F0F6FF] border-t border-[#D3E4FC] max-h-96 overflow-y-auto custom-scrollbar">
                      {/* Bảng từ vựng: hàng xen kẽ trắng / #F0F6FF, bấm 1 hàng để nghe phát âm. */}
                      <div className="rounded-xl border border-[#D3E4FC] overflow-hidden bg-white">
                        <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-[#E3EEFF] text-[11px] font-black uppercase tracking-wider text-[#5B6B85]">
                          <span className="w-6 shrink-0">#</span>
                          <span className="flex-1 min-w-0 grid grid-cols-2 gap-x-4">
                            <span>Từ vựng</span>
                            <span>Nghĩa</span>
                          </span>
                          {vocabulary.some(canPlayVocab) && <span className="w-4 shrink-0" />}
                        </div>
                        {vocabulary.map((v, i) => {
                          const isPlaying = playingVocabId === v.id;
                          const canPlay = canPlayVocab(v);
                          // Trọng âm (đường lên xuống giọng) thay cho dòng cách đọc. Từ viết toàn kana
                          // thì chính chữ của từ là cách đọc nên hình thay luôn chỗ của từ.
                          const pitch = pitchOf(v);
                          const hasReading = Boolean(v.reading && v.reading !== v.word);
                          const pitchOnWord = Boolean(pitch) && isKanaOnly(v.word) && !hasReading;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => playVocabAudio(v)}
                              disabled={!canPlay}
                              title={canPlay ? 'Bấm để nghe phát âm' : undefined}
                              className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 text-left transition-colors ${i > 0 ? 'border-t border-[#E3EEFF]' : ''} ${
                                isPlaying
                                  ? 'bg-[#E3EEFF] shadow-[inset_3px_0_0_#2F7DF6]'
                                  : `${i % 2 === 0 ? 'bg-white' : 'bg-[#F0F6FF]'} ${canPlay ? 'hover:bg-[#E3EEFF]' : 'cursor-default'}`
                              }`}
                            >
                              <span className="w-6 shrink-0 text-[11px] font-bold text-[#8B9BB8] tabular-nums">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              {/* flex-wrap + break-words: từ dài tự động đẩy cách đọc xuống dòng
                                  riêng thay vì đè/tràn ra ngoài - từ ngắn thì 2 phần vẫn nằm chung 1 hàng.
                                  Điện thoại: nghĩa nằm dưới từ; từ sm: 2 cột Từ vựng | Nghĩa. */}
                              <span className="flex-1 min-w-0 grid sm:grid-cols-2 gap-x-4 gap-y-0.5 sm:items-center">
                                <span className={`flex ${pitch ? 'items-center' : 'items-baseline'} flex-wrap gap-x-2 gap-y-0.5`}>
                                  {pitch && pitchOnWord ? (
                                    <PitchAccent segments={pitch} fontPx={18} className="font-bold text-[#1A2A54]" />
                                  ) : (
                                    <span className="font-jp text-lg font-bold text-[#1A2A54] break-words">{v.word}</span>
                                  )}
                                  {pitch && !pitchOnWord ? (
                                    <PitchAccent segments={pitch} fontPx={16} className="font-bold text-[#2F7DF6]" />
                                  ) : (
                                    hasReading && (
                                      <span className="font-jp text-base font-bold text-[#2F7DF6] break-words">{v.reading}</span>
                                    )
                                  )}
                                </span>
                                <span className="text-sm text-[#5B6B85] font-semibold break-words">{v.meaning}</span>
                              </span>
                              {/* Chỉ hiện loa ở từ nghe được (có file audio, hoặc có giọng máy dự phòng
                                  ngoài iOS - xem IS_IOS đầu file); icon bấm không ra tiếng gây hiểu lầm là app lỗi. */}
                              {canPlay && (
                                <Volume2
                                  className={`w-4 h-4 shrink-0 ${isPlaying ? 'text-[#2F7DF6] animate-pulse' : 'text-[#B6D0F7]'}`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 sm:p-4 bg-[#F0F6FF] border-t border-[#D3E4FC]">
                      <div className="rounded-2xl border border-dashed border-[#B6D0F7] bg-white py-8 text-center text-sm text-[#6B7A96] font-medium">
                        Chưa có dữ liệu từ vựng.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Ngữ pháp */}
            <div className={`rounded-2xl overflow-hidden border bg-white transition-all duration-300 ${activeContentTab === 'grammar' ? 'border-[#2F7DF6]/60 shadow-md' : 'border-[#D3E4FC] hover:border-[#B6D0F7]'}`}>
              <button
                onClick={() => toggleContentTab('grammar')}
                className={`w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 font-bold transition-all duration-300 ${activeContentTab === 'grammar' ? 'bg-[#2F7DF6] text-white' : 'bg-white text-[#1A2A54] hover:bg-[#E3EEFF]'}`}
                aria-expanded={activeContentTab === 'grammar'}
              >
                <span className="flex items-center gap-2 uppercase tracking-wide text-sm">
                  <ListChecks className="w-4 h-4 shrink-0" />
                  Ngữ pháp
                  <span className="text-[11px] font-semibold opacity-70 normal-case">({grammar.length})</span>
                </span>
                <ChevronDown className={`w-5 h-5 shrink-0 transition-transform duration-300 ${activeContentTab === 'grammar' ? 'rotate-180' : ''}`} />
              </button>

              <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${activeContentTab === 'grammar' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  {grammar.length > 0 ? (
                    <div className="p-3 sm:p-4 bg-[#F0F6FF] border-t border-[#D3E4FC] flex flex-col gap-2.5 max-h-96 overflow-y-auto custom-scrollbar">
                      {grammar.map((g, i) => (
                        <div key={g.id} className="rounded-xl border border-[#D3E4FC] bg-white hover:border-[#B6D0F7] shadow-sm p-4 flex flex-col gap-1.5 transition-colors">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2F7DF6] bg-[#E3EEFF] px-2 py-0.5 rounded-md w-fit">
                            Mẫu {i + 1}
                          </span>
                          <p className="font-jp text-base md:text-lg font-bold text-[#1E5FD9]">{renderFurigana(g.pattern)}</p>
                          <p className="text-sm text-[#5B6B85] font-semibold">{g.meaning}</p>
                          {g.note && (
                            <p className="text-xs text-[#6B7A96] font-medium leading-relaxed">{g.note}</p>
                          )}
                          {g.exampleJapanese && (
                            <div className="mt-1.5 pt-2.5 border-t border-[#E3EEFF] flex flex-col gap-0.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2F7DF6] bg-[#E3EEFF] px-2 py-0.5 rounded-md w-fit mb-1">
                                Ví dụ
                              </span>
                              {/* Mỗi ví dụ nằm trên 1 dòng riêng (dữ liệu nối các ví dụ bằng \n),
                                  whitespace-pre-line giữ nguyên các lần xuống dòng đó. */}
                              <p className="font-jp text-base md:text-lg text-[#1A2A54] font-bold whitespace-pre-line">{renderFurigana(g.exampleJapanese)}</p>
                              {g.exampleVietnamese && (
                                <p className="text-sm text-[#5B6B85] font-semibold whitespace-pre-line">{g.exampleVietnamese}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 sm:p-4 bg-[#F0F6FF] border-t border-[#D3E4FC]">
                      <div className="rounded-2xl border border-dashed border-[#B6D0F7] bg-white py-8 text-center text-sm text-[#6B7A96] font-medium">
                        Chưa có dữ liệu ngữ pháp.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flashcard ôn từ vựng: logic/giao diện y hệt FlashcardModal của dự án "Xóa mù Kanji"
            (xem FlashcardModal.tsx), chỉ đổi nguồn dữ liệu sang VocabWord của kaiwa. */}
        {vocabulary.length > 0 && (
          <div className="bg-white rounded-2xl p-4 sm:p-5 md:p-6 border border-[#D3E4FC] shadow-sm shrink-0">
            <button
              onClick={() => setIsFlashcardOpen(true)}
              className="w-full bg-[#2F7DF6] hover:bg-[#1E5FD9] p-3 py-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <Layers className="w-6 h-6 text-white" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">Flashcard</span>
            </button>
          </div>
        )}
      </main>
      </div>

      {/* Flashcard ôn từ vựng */}
      <FlashcardModal
        isOpen={isFlashcardOpen}
        onClose={() => setIsFlashcardOpen(false)}
        vocabulary={vocabulary}
      />

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-[#1A2A54]/40 z-[100] flex items-center justify-center p-4 overscroll-none">
          <div className="bg-white border border-[#D3E4FC] rounded-2xl max-w-sm w-full p-6 sm:p-8 shadow-2xl flex flex-col text-center" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-black uppercase text-[#1A2A54] mb-2">Thoát buổi học</h3>
            <p className="text-[#5B6B85] font-medium mb-8">Bạn có chắc chắn muốn quay về trang chủ?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-[#2F7DF6] bg-[#E3EEFF] hover:bg-[#D3E4FC] transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={onHome}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-[#2F7DF6] hover:bg-[#1E5FD9] shadow-sm transition-all"
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
