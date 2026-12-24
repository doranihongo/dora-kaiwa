/** Hình bìa "Tiếng Nhật Kaigo" (trái tim trên đôi bàn tay) - chép nguyên HubHoly trong TopicArt.jsx của dora-nihongo. */
export default function KaigoArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="50 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="kaigo-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD3E5" />
          <stop offset="1" stopColor="#FFF1F7" />
        </linearGradient>
      </defs>
      <rect width="300" height="200" fill="url(#kaigo-bg)" />
      <rect x="0" y="170" width="300" height="30" fill="#FBD3E0" />
      <path d="M150 150C80 108 76 58 108 42C128 32 144 42 150 60C156 42 172 32 192 42C224 58 220 108 150 150Z" fill="#FF9EC4" stroke="#D44E84" strokeWidth="4" strokeLinejoin="round" />
      <rect x="140" y="64" width="20" height="56" rx="6" fill="#FFFFFF" />
      <rect x="122" y="82" width="56" height="20" rx="6" fill="#FFFFFF" />
      <path d="M38 132C70 120 96 138 120 154C140 164 160 164 180 154C204 138 230 120 262 132C236 150 206 184 150 184C94 184 64 150 38 132Z" fill="#FFD9B8" stroke="#E5A577" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
