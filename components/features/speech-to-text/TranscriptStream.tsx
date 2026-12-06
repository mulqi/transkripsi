"use client";

import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";

interface TranscriptStreamProps {
  isListening: boolean;
  isProcessing: boolean;
}

export default function TranscriptStream({
  isListening,
  isProcessing,
}: TranscriptStreamProps) {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];
  const statusLabel = isProcessing
    ? copy.statusProcessing
    : isListening
      ? copy.statusListening
      : copy.statusReady;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="rounded-xl border border-sky-400/30 bg-sky-400/5 p-3"
    >
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-sky-200">
        {statusLabel}
      </p>
      <p className="transcript-text min-h-7 text-slate-200">
        {isProcessing
          ? copy.transcriptProcessingDescription
          : isListening
            ? copy.transcriptListeningDescription
            : copy.transcriptReadyDescription}
      </p>
    </div>
  );
}
