"use client";

import { QUICK_PHRASES, UI_TRANSLATIONS } from "@/lib/constants";
import type { AppLanguage } from "@/types/conversation";
import Button from "@/components/ui/Button";

interface QuickPhraseGridProps {
  language: AppLanguage;
  onSelect: (phrase: string) => void;
}

export default function QuickPhraseGrid({
  language,
  onSelect,
}: QuickPhraseGridProps) {
  const copy = UI_TRANSLATIONS[language];

  return (
    <section aria-labelledby="quick-phrases-title">
      <h3
        id="quick-phrases-title"
        className="mb-2 text-sm font-semibold text-[var(--text-secondary)]"
      >
        {copy.quickPhrases}
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {QUICK_PHRASES.map((phrase) => (
          <Button
            key={phrase.id}
            variant="secondary"
            onClick={() => onSelect(phrase.labels[language])}
            className="h-auto min-h-12 justify-start whitespace-normal px-3 py-2 text-left text-xs leading-5 sm:text-sm"
          >
            {phrase.labels[language]}
          </Button>
        ))}
      </div>
    </section>
  );
}
