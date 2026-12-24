import { useEffect, useState } from 'react';
import { DATA_BASE } from './dataBase';

// ---------------------------------------------------------
// 5 trang công cụ là TRANG THẬT: mỗi trang có địa chỉ riêng và 1 tệp HTML riêng (scripts/build-site.js chép
// index.html vào từng thư mục), chuyển trang là trình duyệt tải trang mới. Phần #hash chỉ dùng cho màn BÊN TRONG
// một trang (cuốn sách, video...) để nút Quay lại đi đúng 1 màn và mở thẳng được từ link.
//
//   /                          trang chủ (khóa học + công cụ học)
//   /#/khoa/<khóa>[/<buổi>]    khóa học / buổi học (màn phủ trên trang chủ)
//   /sachkaiwa/                Sách kaiwa;   #<sách>/<phần>/<bài>   (xem components/shadowing/kaiwaRoute.js)
//   /tokutei/                  Tokutei;      #<ngành>/<phần>/<bài>
//   /nghechinhta/              Nghe chính tả
//   /videoshadowing/           Video shadowing;  #<mã YouTube> = xem video, #ds/<mã> = trọn 1 danh sách phát
//   /kaigo/                    Tiếng Nhật Kaigo;  #<bài>[/luyen-tap], #p2 = danh sách Phần II
//
// Địa chỉ kiểu cũ (/#/shadowing, /#/podcast/<mã>...) được chuyển sang trang mới (redirectOldLinks).
// ---------------------------------------------------------

export type PageName = 'shadowing' | 'tokutei' | 'nghechinhta' | 'podcast' | 'kaigo';

// Tên thư mục của từng trang - PHẢI khớp danh sách PAGES ở scripts/build-site.js.
const PAGE_DIR: Record<PageName, string> = {
  shadowing: 'sachkaiwa',
  tokutei: 'tokutei',
  nghechinhta: 'nghechinhta',
  podcast: 'videoshadowing',
  kaigo: 'kaigo',
};
const PAGE_NAMES = Object.keys(PAGE_DIR) as PageName[];
const ROOT = `${DATA_BASE}/`;

/** Trang đang mở, theo đường dẫn. */
export function currentPage(): PageName | 'home' {
  const path = window.location.pathname;
  const dir = path.startsWith(ROOT) ? path.slice(ROOT.length).split('/')[0] : '';
  return PAGE_NAMES.find((name) => PAGE_DIR[name] === dir) || 'home';
}

/** Địa chỉ nội bộ dạng "#/<trang>/<phần trong trang>", ghép từ đường dẫn + #hash - các bộ đọc địa chỉ dùng dạng này. */
export function routeHash(): string {
  const page = currentPage();
  if (page === 'home') return window.location.hash;
  const sub = window.location.hash.replace(/^#\/?/, '');
  return `#/${page}${sub ? `/${sub}` : ''}`;
}

const pageUrl = (page: PageName, sub = '') => `${ROOT}${PAGE_DIR[page]}/${sub ? `#${sub}` : ''}`;

export type Route =
  | { name: 'home' }
  | { name: 'shadowing' }
  | { name: 'tokutei' }
  | { name: 'nghechinhta' }
  | { name: 'podcast'; videoId?: string | null; playlistId?: string | null }
  | { name: 'kaigo'; sub: string | null; mode: string | null }
  | { name: 'course'; courseId: string; lessonId: string | null };

export const HREF = {
  home: ROOT,
  shadowing: pageUrl('shadowing'),
  tokutei: pageUrl('tokutei'),
  nghechinhta: pageUrl('nghechinhta'),
  podcast: pageUrl('podcast'),
  kaigo: pageUrl('kaigo'),
  /** Một màn bên trong trang, vd page('tokutei', 'holy') */
  page: pageUrl,
  podcastVideo: (youtubeId: string) => pageUrl('podcast', encodeURIComponent(youtubeId)),
  podcastPlaylist: (playlistId: string) => pageUrl('podcast', `ds/${encodeURIComponent(playlistId)}`),
  course: (courseId: string, lessonId?: string | null) =>
    `${ROOT}#/khoa/${encodeURIComponent(courseId)}${lessonId ? `/${encodeURIComponent(lessonId)}` : ''}`,
};

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  switch (parts[0]) {
    case 'shadowing':
      return { name: 'shadowing' };
    case 'tokutei':
      return { name: 'tokutei' };
    case 'nghechinhta':
      return { name: 'nghechinhta' };
    case 'podcast':
      // Mã video YouTube = đúng 11 ký tự [A-Za-z0-9_-]; sai dạng thì coi như không có (về danh sách).
      // PodcastPage tự đọc lại địa chỉ để đổi màn (video / danh sách phát) - hai trường này chỉ để biết thêm từ bên ngoài.
      return {
        name: 'podcast',
        videoId: /^[\w-]{11}$/.test(parts[1] || '') ? parts[1] : null,
        playlistId: parts[1] === 'ds' && parts[2] ? parts[2] : null,
      };
    case 'kaigo':
      return { name: 'kaigo', sub: parts[1] || null, mode: parts[2] || null };
    case 'khoa':
      return parts[1] ? { name: 'course', courseId: parts[1], lessonId: parts[2] || null } : { name: 'home' };
    default:
      return { name: 'home' };
  }
}

/** Route hiện tại, tự cập nhật khi đổi #hash (bấm link trong trang, nút Quay lại/Tiến của trình duyệt). */
export function useRoute(): Route {
  const [hash, setHash] = useState(routeHash);
  useEffect(() => {
    const onChange = () => setHash(routeHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parseHash(hash);
}

/** Link kiểu cũ ở trang chủ (/#/shadowing/..., /#/podcast/...) -> chuyển sang trang thật. Trả true nếu đang chuyển. */
export function redirectOldLinks(): boolean {
  if (currentPage() !== 'home') return false;
  const [, name, sub = ''] = window.location.hash.match(/^#\/(shadowing|tokutei|nghechinhta|podcast)(?:\/(.*))?$/) || [];
  if (!name) return false;
  window.location.replace(pageUrl(name as PageName, sub));
  return true;
}

const withSlash = (p: string) => p.replace(/\/?$/, '/');

/** Đi tới 1 địa chỉ (thêm 1 mục vào lịch sử). replace=true: thay mục hiện tại, không thêm. Khác trang thì tải trang mới. */
export function navigate(href: string, replace = false) {
  const url = new URL(href, window.location.href);
  if (withSlash(url.pathname) !== withSlash(window.location.pathname)) {
    if (replace) window.location.replace(url.href);
    else window.location.assign(url.href);
    return;
  }
  if (!replace && url.hash) {
    window.location.hash = url.hash;
    return;
  }
  const next = window.location.pathname + window.location.search + url.hash;
  if (replace) window.history.replaceState(null, '', next);
  else window.history.pushState(null, '', next);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}
