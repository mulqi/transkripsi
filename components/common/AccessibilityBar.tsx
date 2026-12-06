"use client";

import { Check, Type } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import type { TextSize } from "@/types/conversation";
import Button from "@/components/ui/Button";
import Slider from "@/components/ui/Slider";
import Toggle from "@/components/ui/Toggle";

export default function AccessibilityBar() {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];
  const textSize = useAccessibilityStore((state) => state.textSize);
  const setTextSize = useAccessibilityStore((state) => state.setTextSize);
  const speechRate = useAccessibilityStore((state) => state.speechRate);
  const setSpeechRate = useAccessibilityStore((state) => state.setSpeechRate);
  const hapticFeedback = useAccessibilityStore(
    (state) => state.hapticFeedback,
  );
  const setHapticFeedback = useAccessibilityStore(
    (state) => state.setHapticFeedback,
  );
  const textSizes: { value: TextSize; label: string; sample: string }[] = [
    { value: "normal", label: copy.textSizeNormal, sample: "A" },
    { value: "large", label: copy.textSizeLarge, sample: "A+" },
    { value: "xlarge", label: copy.textSizeXLarge, sample: "A++" },
  ];

  return (
    <section
      aria-label={copy.accessibilitySettings}
      className="flex flex-col gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
          <Type aria-hidden="true" size={16} />
          {copy.textSize}
        </span>
        {textSizes.map((option) => (
          <Button
            key={option.value}
            variant={textSize === option.value ? "primary" : "secondary"}
            aria-pressed={textSize === option.value}
            aria-label={`${copy.textSize} ${option.label}`}
            onClick={() => setTextSize(option.value)}
            className="px-3"
          >
            {option.sample}
            {textSize === option.value && (
              <Check aria-hidden="true" size={14} />
            )}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <Slider
          label={copy.speechRate}
          min={0.6}
          max={1.4}
          step={0.1}
          value={speechRate}
          valueLabel={`${speechRate.toFixed(1)}x`}
          onChange={(event) => setSpeechRate(Number(event.target.value))}
          className="h-10"
        />
        <div className="min-w-48">
          <Toggle
            checked={hapticFeedback}
            onChange={setHapticFeedback}
            label={copy.hapticFeedback}
            description={copy.hapticDescription}
          />
        </div>
      </div>
    </section>
  );
}
