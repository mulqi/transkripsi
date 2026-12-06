"use client";

import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";

interface LiveWaveformProps {
  levels: number[];
  isActive: boolean;
}

export default function LiveWaveform({
  levels,
  isActive,
}: LiveWaveformProps) {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];

  return (
    <div
      role="img"
      aria-label={isActive ? copy.waveformActive : copy.waveformInactive}
      className="pointer-events-none flex h-12 items-center justify-center gap-1 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)] px-3"
    >
      {levels.map((level, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`w-1.5 rounded-full ${
            isActive ? "bg-sky-300" : "bg-slate-600"
          }`}
          style={{
            height: `${Math.max(4, Math.round(level * 36))}px`,
            opacity: isActive ? Math.max(0.45, level) : 0.7,
          }}
        />
      ))}
    </div>
  );
}
