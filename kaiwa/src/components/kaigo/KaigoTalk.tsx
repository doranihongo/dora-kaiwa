import { useMemo, type ComponentType } from 'react';
import PracticeView from '../shadowing/KaiwaPracticeView.jsx';
import { KW_CSS, useSoftScrollLock } from '../shadowing/KaiwaModal.jsx';
import { kaigoImg, splitPlace, type KaigoLesson, type KaigoSpeaker } from './kaigoData';

// BÀI MẪU CÂU / HỘI THOẠI của Kaigo: dùng ĐÚNG màn chi tiết bài của phần Shadowing (KaiwaPracticeView, kiểu không audio như Tokutei),
// trong cùng khung cửa sổ (điện thoại toàn màn hình, máy tính là popup) - user 24/12. Ở đây chỉ đổi dữ liệu Kaigo sang dạng màn đó đọc.
const KaiwaPracticeView = PracticeView as unknown as ComponentType<Record<string, unknown>>;

function toShadowing(lesson: KaigoLesson, vai: Record<string, KaigoSpeaker>) {
  // Người học = hộ lý của tình huống; Suzuki là đồng nghiệp nên đứng bên trái như những người khác.
  const laNguoiHoc = (who: string) => who !== 'S' && !!vai[who]?.nv;
  return {
    tieuDeVi: lesson.vi,
    khongAudio: true,
    vai: Object.fromEntries(Object.entries(vai).map(([k, v]) => [k, laNguoiHoc(k) ? 'Hộ lý' : splitPlace(v.vi)[0]])),
    conversations: lesson.scenes!.map((scene) => ({
      context: scene.vi,
      hinh: kaigoImg(scene.img),
      nguoiHoc: scene.lines.find((ln) => ln && laNguoiHoc(ln.who))?.who,
      dialogues: scene.lines.flatMap<Record<string, unknown>>((ln, i) => {
        if (!ln) return [];
        if (ln.who === '#') return [{ hanhDong: true, ja: ln.ja, vi: ln.vi }];
        return [{ speaker: ln.who, ja: ln.ja, vi: ln.vi, ngatDoan: i > 0 && !scene.lines[i - 1] }];
      }),
    })),
  };
}

export default function KaigoTalk({ lesson, vai, onBack }: { lesson: KaigoLesson; vai: Record<string, KaigoSpeaker>; onBack: () => void }) {
  useSoftScrollLock(true);
  const data = useMemo(() => toShadowing(lesson, vai), [lesson, vai]);
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center touch-none overscroll-none kw-fade p-0 sm:p-6 bg-gray-900/80 sm:backdrop-blur-sm">
      <style>{KW_CSS}</style>
      <div role="dialog" aria-modal="true" aria-label={lesson.vi} data-kaigo-talk className="relative bg-white w-full sm:shadow-2xl flex flex-col overflow-hidden kw-pop max-w-4xl h-full rounded-none sm:h-[86vh] sm:rounded-3xl">
        <KaiwaPracticeView
          key={lesson.id}
          lesson={data}
          level="kaigo"
          boChuyenBai
          onBack={onBack}
        />
      </div>
    </div>
  );
}
