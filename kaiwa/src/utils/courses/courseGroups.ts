import type { Lesson } from '../../types';

/**
 * Nhóm các buổi học của 1 khóa theo ĐỀ MỤC (Làm quen, Nơi ở, Ăn uống, ...) để
 * trang chi tiết khóa học (CourseDetail.tsx) liệt kê PHẲNG toàn bộ 30 buổi,
 * mỗi nhóm có 1 dòng tiêu đề phía trên - giống cách web dạy học mới
 * (dora-nihongo) chia "unit" trong Lộ trình. Không có đóng/mở, không có chặng
 * Khởi động/Tăng tốc/Về đích nữa.
 *
 * `count` = số buổi LIÊN TIẾP của nhóm đó, tính theo thứ tự buổi (sort_order)
 * của khóa. Tổng count của mỗi khóa phải bằng số buổi (30). Tên nhóm + số buổi
 * lấy từ trường `unit` của từng buổi trong lộ trình của dora-nihongo
 * (src/kaiwa/data/lotrinh.json).
 *
 * Khóa nào KHÔNG có mặt trong bảng dưới đây thì hiển thị 1 danh sách phẳng
 * không đề mục (getCourseGroups trả về null). Khớp theo course.id (cột id của
 * bảng kaiwa_courses trên Supabase) - không phụ thuộc tên hiển thị của khóa.
 */
const COURSE_GROUP_CONFIG: Record<string, { label: string; count: number }[]> = {
  // Kaiwa Sơ cấp 1 (N5)
  'kaiwa-socap': [
    { label: 'Làm quen', count: 4 },
    { label: 'Nơi ở', count: 2 },
    { label: 'Ăn uống', count: 3 },
    { label: 'Mua sắm', count: 5 },
    { label: 'Đi lại', count: 4 },
    { label: 'Ngày nghỉ', count: 4 },
    { label: 'Dịch vụ & điện thoại', count: 3 },
    { label: 'Sức khỏe', count: 3 },
    { label: 'An toàn', count: 2 },
  ],
  // Kaiwa Sơ cấp 2 (N4)
  'kaiwa-socap2': [
    { label: 'Tìm nhà & nơi ở', count: 4 },
    { label: 'Thủ tục & liên lạc', count: 4 },
    { label: 'Mua sắm khôn ngoan', count: 3 },
    { label: 'Sức khỏe', count: 3 },
    { label: 'Ăn uống & mời khách', count: 3 },
    { label: 'Bạn bè & học tiếng Nhật', count: 4 },
    { label: 'Đi lại & du lịch', count: 4 },
    { label: 'Lễ hội & dịch vụ', count: 3 },
    { label: 'Thiên tai & an toàn', count: 2 },
  ],
  // Kaiwa Trung cấp (N3)
  'kaiwa-trungcap': [
    { label: 'Giấy tờ & tiền bạc', count: 4 },
    { label: 'Nhà ở', count: 3 },
    { label: 'Sức khỏe', count: 3 },
    { label: 'Khẩn cấp', count: 4 },
    { label: 'Mua sắm & dịch vụ', count: 5 },
    { label: 'Đi lại & du lịch', count: 4 },
    { label: 'Giao tiếp', count: 4 },
    { label: 'Quan hệ & văn hóa', count: 3 },
  ],
};

export interface CourseGroup {
  /** Tên đề mục hiển thị phía trên nhóm buổi học. */
  label: string;
  /**
   * Vị trí (0-based) của buổi đầu tiên trong nhóm, tính trên mảng lessons GỐC
   * của cả khóa - để đánh số thứ tự buổi (STT) liên tục từ 01 tới 30 qua các
   * nhóm, không bị reset về 01 ở mỗi nhóm.
   */
  startIndex: number;
  lessons: Lesson[];
}

/**
 * @returns null nếu khóa chưa được cấu hình nhóm (nơi gọi tự hiển thị danh
 *   sách phẳng không đề mục), hoặc mảng nhóm đã được cắt từ `lessons`.
 */
export function getCourseGroups(courseId: string, lessons: Lesson[]): CourseGroup[] | null {
  const config = COURSE_GROUP_CONFIG[String(courseId).trim()];
  if (!config || lessons.length === 0) return null;

  const groups: CourseGroup[] = [];
  let cursor = 0;
  for (const { label, count } of config) {
    const slice = lessons.slice(cursor, cursor + count);
    if (slice.length > 0) groups.push({ label, startIndex: cursor, lessons: slice });
    cursor += count;
  }
  // Lỡ thêm buổi mới mà quên cập nhật `count` ở trên -> gộp buổi dư vào nhóm
  // cuối thay vì để mất khỏi danh sách hiển thị.
  if (cursor < lessons.length && groups.length > 0) {
    groups[groups.length - 1].lessons.push(...lessons.slice(cursor));
  }
  return groups;
}
