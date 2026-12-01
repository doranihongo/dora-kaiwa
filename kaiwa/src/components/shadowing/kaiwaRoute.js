// ĐỊA CHỈ bên trong trang Sách kaiwa / Tokutei - mở popup chọn bài / vào chi tiết 1 bài thì ghi địa chỉ, tải lại trang mở đúng chỗ:
//   /sachkaiwa/                            danh sách các cuốn
//   /sachkaiwa/#<id sách>                  trang của cuốn (danh sách các phần)
//   /sachkaiwa/#<id sách>/<phần>           popup danh sách bài của phần số <phần> (đếm từ 1)
//   /sachkaiwa/#<id sách>/<phần>/<bài>     trang chi tiết của bài số <bài> (đếm từ 1 theo SỐ BÀI trong danh sách)
// Đổi địa chỉ bằng history.replaceState (không thêm mục lịch sử, không bắn hashchange nên không lặp vòng); dán / sửa tay địa chỉ hay nút Lùi của trình duyệt thì có hashchange -> ShadowingPage + KaiwaModal đọc lại.
import { HREF, currentPage, routeHash } from '../../utils/route';

// Sách ngành nghề (id "tokutei<ngành>") nằm ở trang riêng /tokutei/#<ngành>; các sách khác ở /sachkaiwa/#<id sách>.
const laTokutei = (slug) => slug.startsWith('tokutei');
const trangCua = (slug) => (laTokutei(slug) ? 'tokutei' : 'shadowing');
const tenTrongTrang = (slug) => (laTokutei(slug) ? slug.slice('tokutei'.length) : slug);
export const bookHref = (slug) => HREF.page(trangCua(slug), tenTrongTrang(slug));

export function parseKaiwaHash(hash) {
    let h = String(hash ?? routeHash()).replace(/^#\/?/, '');
    try { h = decodeURIComponent(h); } catch { /* giữ nguyên */ }
    const [trang = '', slug = '', p, l] = h.split('/');
    if (trang !== 'shadowing' && trang !== 'tokutei') return { slug: '', part: null, lesson: null };
    const so = (x) => { const n = Number(x); return x !== undefined && x !== '' && Number.isInteger(n) && n >= 1 ? n : null; };
    const part = so(p);
    const id = trang === 'tokutei' && slug ? `tokutei${slug}` : slug;
    return { slug: id.toLowerCase(), part, lesson: part != null ? so(l) : null };
}

export function setKaiwaHash(slug, part, lesson) {
    if (currentPage() !== trangCua(slug)) return; // không ở trang của cuốn này
    const h = `#${tenTrongTrang(slug)}${part ? `/${part}` : ''}${part && lesson ? `/${lesson}` : ''}`;
    if (window.location.hash === h) return;
    try { window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + h); } catch { window.location.hash = h; }
}
