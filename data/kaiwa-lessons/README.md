# Nội dung 3 khóa Kaiwa (30 buổi × 3)

Nội dung từ vựng và ngữ pháp của 90 buổi học, lấy từ Lộ trình của web dạy học mới
(dora-nihongo) và đồng bộ vào bảng `kaiwa_lessons` trên Supabase ngày 03/12/2026.

| File | Khóa (`course_id`) | Cấp độ |
| --- | --- | --- |
| `kaiwa-socap.json` | Kaiwa Sơ cấp 1 | N5 |
| `kaiwa-socap2.json` | Kaiwa Sơ cấp 2 | N4 |
| `kaiwa-trungcap.json` | Kaiwa Trung cấp | N3 |

Mỗi file có 30 buổi, mỗi buổi gồm:

- `sort_order`: số thứ tự buổi (1–30), khớp cột `sort_order` trong `kaiwa_lessons`.
- `group`: đề mục nhóm hiển thị trên trang khóa học (cấu hình hiển thị nằm ở
  `kaiwa/src/utils/courses/courseGroups.ts`).
- `title`: tên buổi, dạng `BUỔI n: …`.
- `vocabulary`: danh sách `{ id, word, reading, meaning }`.
- `grammar`: danh sách `{ id, pattern, meaning, note, exampleJapanese, exampleVietnamese }`.
  Các câu ví dụ trong cùng một mẫu cách nhau bằng ký tự xuống dòng (`\n`).

Furigana viết dạng `[漢字](かんじ)`. Từ chỉ viết bằng kana thì `reading` để trống.

File này chỉ để lưu và đối chiếu. Web đọc nội dung từ Supabase, nên sửa nội dung ở đây
không tự đổi trên web; muốn đổi phải cập nhật cả bảng `kaiwa_lessons`.
