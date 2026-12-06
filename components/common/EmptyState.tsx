"use client";

import { MessageCircleMore } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export default function EmptyState({
  title,
  description,
}: EmptyStateProps) {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];

  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
      <div
        aria-hidden="true"
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-sky-300"
      >
        <MessageCircleMore size={22} />
      </div>
      <h2 className="text-base font-semibold">{title ?? copy.emptyTitle}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
        {description ?? copy.emptyDescription}
      </p>
    </div>
  );
}
