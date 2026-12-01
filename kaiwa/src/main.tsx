import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { CoursesProvider } from './CoursesContext';
import { preventStickyButtonFocus } from './utils/preventStickyButtonFocus';
import { redirectOldLinks } from './utils/route';

// Chặn lỗi "nút bị dính" trong toàn app - xem giải thích chi tiết trong
// utils/preventStickyButtonFocus.ts.
preventStickyButtonFocus();

// Link kiểu cũ (/#/shadowing...) được đẩy sang trang thật - kể cả khi bấm vào lúc đang ở trang chủ.
window.addEventListener('hashchange', redirectOldLinks);

if (!redirectOldLinks()) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <CoursesProvider>
        <App />
      </CoursesProvider>
    </StrictMode>,
  );
}