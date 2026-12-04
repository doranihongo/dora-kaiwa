import { pitchShape, PITCH_BOX_H, PITCH_FONT, type PitchSegment } from '../utils/pitchAccent';

interface PitchAccentProps {
  segments: PitchSegment[];
  /** Cỡ chữ kana (px) khi đủ chỗ; hẹp quá thì hình tự thu nhỏ theo bề ngang của khung chứa. */
  fontPx: number;
  className?: string;
}

/**
 * Cách đọc kana kèm ĐƯỜNG LÊN XUỐNG GIỌNG (đỏ): đường chạy trên chữ khi đọc cao, dưới chữ khi đọc
 * thấp, cuối từ bẻ lên/xuống nếu trợ từ theo sau đổi độ cao. Màu chữ lấy theo `currentColor`.
 * Cụm nhiều đoạn: mỗi đoạn một đường riêng.
 */
export default function PitchAccent({ segments, fontPx, className = '' }: PitchAccentProps) {
  const scale = fontPx / PITCH_FONT;
  const inCluster = segments.length > 1;
  const label = segments.map(([kana, n]) => `${kana} (trọng âm ${n})`).join(', ');

  return (
    <span
      role="img"
      aria-label={label}
      title={segments.map(([, n]) => `Trọng âm ${n}`).join(' · ')}
      className={`inline-flex items-center max-w-full font-jp ${className}`}
      style={{ gap: 20 * scale }}
    >
      {segments.map(([kana, n], i) => {
        const shape = pitchShape(kana, n, inCluster);
        const w = shape.width * scale;
        return (
          <svg
            key={`${kana}|${i}`}
            viewBox={`0 0 ${shape.width} ${PITCH_BOX_H}`}
            aria-hidden="true"
            style={{ display: 'block', width: w, height: 'auto', aspectRatio: `${shape.width} / ${PITCH_BOX_H}`, flex: '0 1 auto', minWidth: 0 }}
          >
            {shape.chars.map((c, j) => (
              <text key={j} x={c.x} y="28" textAnchor="middle" fontSize={PITCH_FONT} fontWeight="700" style={{ fill: 'currentColor', fontFamily: 'inherit' }}>
                {c.m}
              </text>
            ))}
            <path d={shape.d} fill="none" stroke="#E5322D" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        );
      })}
    </span>
  );
}
