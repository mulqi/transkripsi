"use client";

import { Send, Volume2 } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import Button from "@/components/ui/Button";

interface SpeechComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export default function SpeechComposer({
  value,
  onChange,
  onSubmit,
  disabled = false,
}: SpeechComposerProps) {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-2"
    >
      <label
        htmlFor="speech-message"
        className="text-sm font-semibold text-[var(--text-secondary)]"
      >
        {copy.messageInputLabel}
      </label>
      <textarea
        id="speech-message"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        maxLength={1000}
        placeholder={copy.messagePlaceholder}
        className="min-h-24 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-base leading-6 text-[var(--text-primary)] placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-sky-400"
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[var(--text-secondary)]">
          {copy.characterCount.replace("{count}", String(value.length))}
        </p>
        <Button
          type="submit"
          variant="primary"
          disabled={disabled || !value.trim()}
          aria-label={copy.speakButtonLabel}
        >
          <Volume2 aria-hidden="true" size={17} />
          {copy.speak}
          <Send aria-hidden="true" size={16} />
        </Button>
      </div>
    </form>
  );
}
