import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import SiteNav from '../components/SiteNav';
import InnerNav from '../components/shadowing/InnerNav.jsx';
import KaigoWords from '../components/kaigo/KaigoWords';
import KaigoQuiz from '../components/kaigo/KaigoQuiz';
import KaigoTalk from '../components/kaigo/KaigoTalk';
import { flatLessons, kaigoImg, loadKaigo, type KaigoData, type KaigoLesson, type KaigoSection } from '../components/kaigo/kaigoData';
import { danhDauDaXem, useDaXem } from '../components/shadowing/kaiwaDaXem.js';
import { HREF, navigate } from '../utils/route';

// TRANG "TIẾNG NHẬT KAIGO" (/kaigo/) - nội dung + hình chép nguyên từ /kaiwa/ho-ly của dora-nihongo (bên đó là slide trình chiếu 16:9 để dạy);
// ở đây dựng lại thành trang cuộn cho học viên tự học, ưu tiên điện thoại. Không có audio, đúng như bản gốc.
//   /kaigo/  và  /kaigo/#p2     danh sách bài của Phần I / Phần II
//   /kaigo/#1-3-1               một bài (từ vựng hoặc hội thoại)
//   /kaigo/#1-3-1/luyen-tap     luyện tập của bài từ vựng
const NO_TAP = { WebkitTapHighlightColor: 'transparent' } as const;
const NAV_FONT = { fontFamily: 'ui-sans-serif, system-ui, sans-serif' } as const;
const WRAP = 'max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8';
const PRIMARY = 'flex items-center justify-center h-12 px-6 rounded-xl bg-[#2F7DF6] hover:bg-[#1E5FD9] font-bold text-white transition-colors';

const lessonHref = (id: string) => HREF.page('kaigo', id);
const quizHref = (id: string) => HREF.page('kaigo', `${id}/luyen-tap`);
const partHref = (part: number) => (part ? HREF.page('kaigo', `p${part + 1}`) : HREF.kaigo);
const seenKey = (id: string) => `kaigo:${id}`;
const sizeOf = (s: KaigoSection) => (s.items ? `${s.items.length} từ vựng` : `Hội thoại · ${s.scenes!.length} tình huống`);

/** Danh sách bài của nút CHỌN BÀI, có tên phần + chương đứng trên mỗi nhóm */
const lessonMenu = (data: KaigoData, lessons: KaigoLesson[], at: number) =>
  lessons.map((l, i) => ({
    key: l.id,
    label: l.vi,
    href: lessonHref(l.id),
    active: i === at,
    head: i === 0 || lessons[i - 1].chapter !== l.chapter || lessons[i - 1].part !== l.part
      ? `${data.parts[l.part].vi.split(' · ')[0]} · ${l.chapter}` : undefined,
  }));

export default function KaigoPage({ sub, mode }: { sub: string | null; mode: string | null }) {
  const [data, setData] = useState<KaigoData | null>(null);
  const [error, setError] = useState(false);
  const load = () => {
    setError(false);
    loadKaigo().then(setData).catch(() => setError(true));
  };
  useEffect(load, []);

  const lessons = useMemo(() => (data ? flatLessons(data) : []), [data]);
  const at = lessons.findIndex((l) => l.id === sub);
  const lesson = at >= 0 ? lessons[at] : null;
  const quiz = mode === 'luyen-tap' && !!lesson?.items;

  // Mở bài thì lên đầu trang; về danh sách thì trả lại đúng chỗ đang cuộn.
  // Bài hội thoại là cửa sổ phủ trên danh sách (như trang Sách kaiwa / Tokutei) nên vẫn tính là màn danh sách.
  const screen = lesson?.items ? `${lesson.id}${quiz ? '/q' : ''}` : 'list';
  const listScroll = useRef(0);
  useEffect(() => {
    if (screen !== 'list') return undefined;
    const save = () => { listScroll.current = window.scrollY; };
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [screen]);
  useLayoutEffect(() => {
    window.scrollTo(0, screen === 'list' ? listScroll.current : 0);
  }, [screen]);

  useEffect(() => {
    if (lesson) danhDauDaXem(seenKey(lesson.id));
  }, [lesson]);

  if (!data) {
    return (
      <Shell>
        <Title />
        {error ? (
          <div className="text-center">
            <p className="font-semibold text-[#5B6B85]">Chưa tải được bài học. Kiểm tra mạng rồi thử lại nhé.</p>
            <button type="button" onClick={load} className={`${PRIMARY} mt-4 mx-auto`}>Thử lại</button>
          </div>
        ) : (
          <div role="status" aria-label="Đang tải" className="w-10 h-10 mx-auto border-4 border-[#2F7DF6] border-t-transparent rounded-full animate-spin" />
        )}
      </Shell>
    );
  }
  if (!lesson?.items) {
    return (
      <>
        <LessonList data={data} part={lesson ? lesson.part : sub === 'p2' ? 1 : 0} />
        {lesson && <KaigoTalk lesson={lesson} vai={data.vai} onBack={() => navigate(partHref(lesson.part))} />}
      </>
    );
  }
  return <LessonScreen key={screen} data={data} lessons={lessons} at={at} quiz={quiz} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#F0F6FF]">
      <SiteNav active="kaigo" />
      <main className="pt-16">
        <section className={`${WRAP} pt-8 sm:pt-14 pb-[calc(4rem+env(safe-area-inset-bottom))]`}>{children}</section>
      </main>
    </div>
  );
}

const Title = () => (
  <h1 className="text-center mb-6 sm:mb-10 text-3xl md:text-5xl font-bold tracking-tight leading-[1.05] uppercase text-[#1A2A54]">Tiếng Nhật Kaigo</h1>
);

// ---------- DANH SÁCH: chọn phần, dưới là các bài xếp theo chương ----------
function LessonList({ data, part }: { data: KaigoData; part: number }) {
  const daXem = useDaXem();
  return (
    <Shell>
      <Title />
      <div className="grid grid-cols-2 gap-1.5 p-1.5 max-w-2xl mx-auto rounded-2xl bg-white border border-[#D3E4FC] shadow-sm">
        {data.parts.map((p, i) => {
          const [name, about] = p.vi.split(' · ');
          return (
            <button
              key={p.vi}
              type="button"
              aria-pressed={i === part}
              onClick={() => navigate(partHref(i), true)}
              style={NO_TAP}
              className={`px-2 py-2.5 rounded-xl text-center transition-colors ${i === part ? 'bg-[#2F7DF6] text-white' : 'text-[#5B6B85] hover:bg-[#E3EEFF]'}`}
            >
              <span className="block text-base sm:text-lg font-black">{name}</span>
              <span className="block text-[13px] sm:text-sm font-semibold leading-snug">{about}</span>
            </button>
          );
        })}
      </div>

      {data.parts[part].chapters.map((c) => (
        <section key={c.so} className="mt-8 sm:mt-10">
          <h2 className="mb-3 text-lg sm:text-xl font-black text-[#1A2A54]">{c.so}. {c.vi}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {c.sections.map((s) => (
              <a
                key={s.id}
                href={lessonHref(s.id)}
                data-kaigo-lesson={s.id}
                style={NO_TAP}
                className="flex items-center gap-3 p-2.5 bg-white rounded-2xl border border-[#D3E4FC] shadow-sm hover:shadow-md hover:border-[#B6D0F7] transition-all"
              >
                <span className={`w-16 h-16 shrink-0 p-1 rounded-xl ${s.items ? 'bg-[#E3EEFF]' : 'bg-[#FFE6F0]'}`}>
                  <img src={kaigoImg((s.items || s.scenes!)[0].img)} alt="" loading="lazy" draggable={false} className="w-full h-full object-contain" />
                </span>
                <span className="flex-1 min-w-0">
                  {/* bài đã mở trong phiên này: tên màu tím, như trang Sách kaiwa */}
                  <span className={`block font-bold leading-snug ${daXem(seenKey(s.id)) ? 'text-[#7C3AED]' : 'text-[#1A2A54]'}`}>{s.vi}</span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#5B6B85]">{sizeOf(s)}</span>
                </span>
                <ChevronRight className="w-5 h-5 shrink-0 text-[#8B9BB8]" strokeWidth={3} />
              </a>
            ))}
          </div>
        </section>
      ))}
    </Shell>
  );
}

// ---------- MỘT BÀI TỪ VỰNG ----------
function LessonScreen({ data, lessons, at, quiz }: { data: KaigoData; lessons: KaigoLesson[]; at: number; quiz: boolean }) {
  const lesson = lessons[at];
  const next = lessons[at + 1];
  const pool = useMemo(() => lessons.flatMap((l) => l.items || []), [lessons]);
  const listHref = partHref(lesson.part);

  // Luyện tập: chỉ có thanh trên, vì đáy màn hình dành cho đáp án + nút sang câu.
  if (quiz) {
    return (
      <div className="min-h-dvh bg-[#F0F6FF]">
        <nav className="fixed top-0 inset-x-0 z-40 bg-[#F0F6FF] border-b border-[#D3E4FC]" style={NAV_FONT}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
            <a href={lessonHref(lesson.id)} style={NO_TAP} className="flex items-center gap-2 min-w-0">
              <span className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-[#E3EEFF] text-[#2F7DF6]"><ArrowLeft className="w-5 h-5" strokeWidth={3} /></span>
              <span className="text-base sm:text-lg font-black text-blue-800 whitespace-nowrap">LUYỆN TẬP</span>
            </a>
            <a href={HREF.home} style={NO_TAP} className="inline-flex items-center px-4 h-10 bg-[#DCEAFE] hover:bg-[#BFDBFE] rounded-full text-sm font-bold text-[#2F7DF6] shadow-sm shrink-0 whitespace-nowrap transition-colors">TRANG CHỦ</a>
          </div>
        </nav>
        <main className="pt-14 sm:pt-16">
          <div className={`${WRAP} pt-5 sm:pt-8 pb-[calc(3rem+env(safe-area-inset-bottom))]`}>
            <KaigoQuiz
              items={lesson.items!}
              pool={pool}
              after={(
                <>
                  {next && <a href={lessonHref(next.id)} style={NO_TAP} className={`${PRIMARY} mt-3`}>Bài tiếp theo</a>}
                  <a href={listHref} style={NO_TAP} className="mt-3 flex items-center justify-center h-12 rounded-xl font-bold text-[#5B6B85] hover:bg-[#F0F6FF] transition-colors">Về danh sách</a>
                </>
              )}
            />
          </div>
        </main>
      </div>
    );
  }

  // Chuyển bài như web Phá Đảo: ‹ CHỌN BÀI › - ghim đáy trên điện thoại, giữa thanh trên ở máy tính; bấm chữ thì bung danh sách bài.
  const tab = {
    key: 'chon-bai',
    label: 'CHỌN BÀI',
    donVi: 'Bài',
    prevHref: at > 0 ? lessonHref(lessons[at - 1].id) : null,
    nextHref: next ? lessonHref(next.id) : null,
    menuWidth: 'w-72',
    menu: lessonMenu(data, lessons, at),
  };

  return (
    <div className="min-h-dvh bg-[#F0F6FF]">
      <InnerNav backHref={listHref} backLabel="Danh sách" tab={tab} />
      <main className="pt-14 sm:pt-16">
        <div className={`${WRAP} pt-5 sm:pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-16`}>
          <p className="text-sm font-semibold text-[#5B6B85]">{lesson.chapter} · {sizeOf(lesson)}</p>
          <h1 className="mt-0.5 mb-4 text-2xl sm:text-3xl font-black text-[#1A2A54] leading-tight">{lesson.vi}</h1>
          <KaigoWords items={lesson.items!} />
          <a href={quizHref(lesson.id)} data-kaigo-quiz style={NO_TAP} className={`${PRIMARY} mt-6 w-full sm:max-w-sm mx-auto`}>Luyện tập</a>
        </div>
      </main>
    </div>
  );
}
