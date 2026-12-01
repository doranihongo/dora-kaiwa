import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Furi, FURI_RE } from './KaiwaFuri.jsx';

// POPUP TỪ VỰNG / NGỮ PHÁP CỦA BÀI (user 01/12): hai nút ở cuối khung "Giải thích" của trang chi tiết bài mở popup này, liệt kê từ vựng hoặc mẫu ngữ pháp
// của ĐÚNG bài đang xem (lesson.tuVungBai / lesson.mauCau do nguon/_tools/publish_local.py tách từ mục "Từ cần nhớ" / "Mẫu câu").
// Mỗi mục: { jaF: chữ Nhật có furigana [漢字](かな), vi: nghĩa, note?: ghi chú ("câu lịch sự", "học thuộc"...), cap?: cấp độ (KHÔNG hiện, user 01/12) }.
//   - TỪ VỰNG: từ (chữ Nhật) + CÁCH ĐỌC bằng kana ngay cạnh (bỏ khi từ không có chữ Hán) + nghĩa.
//   - NGỮ PHÁP: mẫu câu có FURIGANA trên chữ Hán (luôn hiện, không phụ thuộc nút Furi) + nghĩa + ghi chú.
// Bố cục: mỗi mục 1 khối, chữ dài thì tự xuống dòng (overflow-wrap:anywhere) chứ không tràn / đè lên mục khác; cách đọc và từ nằm cùng hàng, hàng không đủ chỗ thì cách đọc xuống dòng dưới.
// Vẽ qua PORTAL ra document.body (z cao hơn cửa sổ bài z-[500]) để lớp nền phủ kín màn hình, giống popup Hướng dẫn.
export const LOAI_TU_MAU = {
    tuvung: { nhan: 'Từ vựng', truong: 'tuVungBai' },
    maucau: { nhan: 'Ngữ pháp', truong: 'mauCau' },
};

const GAY = '[overflow-wrap:anywhere]'; // chữ dài không có chỗ ngắt vẫn bẻ dòng được

const chuThuong = (jaF) => String(jaF || '').replace(FURI_RE, '$1'); // bỏ furigana: "[講習](こうしゅう)" -> "講習"
// Cách đọc đầy đủ bằng kana: thay mỗi cụm [chữ Hán](kana) bằng kana; từ không có chữ Hán thì không cần dòng cách đọc.
const cachDoc = (jaF) => (String(jaF || '').search(/\[[^\[\]]+\]\([^)]*\)/) < 0 ? '' : String(jaF).replace(FURI_RE, '$2'));

function MucTuVung({ m }) {
    const tu = chuThuong(m.jaF);
    const doc = cachDoc(m.jaF);
    return (
        <li className="px-5 py-3.5 border-b border-[#E3EEFF] last:border-b-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className={`min-w-0 max-w-full text-xl font-bold text-[#1A2A54] font-sans leading-snug ${GAY}`}>{tu}</span>
                {doc && <span className={`min-w-0 max-w-full text-[15px] font-semibold text-[#2F7DF6] leading-snug ${GAY}`}>{doc}</span>}
            </div>
            <Nghia m={m} />
        </li>
    );
}

function MucNguPhap({ m }) {
    return (
        <li className="px-5 py-3.5 border-b border-[#E3EEFF] last:border-b-0">
            {/* furigana luôn bật; lineHeight rộng để dòng có furigana không chạm dòng trên / dưới khi mẫu dài phải xuống dòng */}
            <div className={`text-xl font-bold text-[#1A2A54] font-sans ${GAY}`} style={{ lineHeight: 1.75 }}>
                <Furi text={m.jaF} show kieu="thoai" />
            </div>
            <Nghia m={m} />
        </li>
    );
}

function Nghia({ m }) {
    if (!m.vi && !m.note) return null;
    return (
        <div className={`mt-0.5 text-sm font-medium text-[#5B6B85] leading-relaxed ${GAY}`}>
            {m.vi}
            {m.note && <span className="text-[#8B9BB8]">{m.vi ? ' · ' : ''}{m.note}</span>}
        </div>
    );
}

export default function KaiwaTuMauBai({ loai, lesson, onClose }) {
    const cau = LOAI_TU_MAU[loai];
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);
    if (!cau) return null;
    const ds = lesson[cau.truong] || [];
    const tenBai = lesson.tenDS || lesson.title;
    return createPortal(
        <div className="fixed inset-0 z-[700] flex items-center justify-center bg-gray-900/30 backdrop-blur-[4px] p-3 sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={cau.nhan}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85dvh] flex flex-col overflow-hidden border border-[#D3E4FC] cursor-default"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-5 py-3.5 border-b border-[#D3E4FC] bg-[#F0F6FF] flex items-center gap-3 shrink-0">
                    <div className="min-w-0 flex-1">
                        <h3 className="font-black text-base text-[#1A2A54] uppercase tracking-wider leading-tight">{cau.nhan} <span className="text-[#8B9BB8] font-bold">({ds.length})</span></h3>
                        {tenBai && <p className="mt-0.5 text-xs font-semibold text-[#6B7A96] truncate">{tenBai}</p>}
                    </div>
                    <button type="button" onClick={onClose} aria-label="Đóng" style={{ WebkitTapHighlightColor: 'transparent' }} className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-[#E3EEFF] text-[#8B9BB8] hover:bg-red-50 hover:text-red-600 transition-all shadow-sm outline-none">
                        <X className="w-6 h-6" strokeWidth={2.5} />
                    </button>
                </div>
                <ul className="overflow-y-auto overscroll-contain custom-scrollbar flex-1 list-none m-0 p-0">
                    {ds.map((m, i) => (loai === 'tuvung' ? <MucTuVung key={i} m={m} /> : <MucNguPhap key={i} m={m} />))}
                </ul>
            </div>
        </div>,
        document.body,
    );
}
