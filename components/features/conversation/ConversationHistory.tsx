"use client";

import { Volume2 } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import type { AppLanguage, ConversationMessage, TextSize } from "@/types/conversation";
import EmptyState from "@/components/common/EmptyState";

interface ConversationHistoryProps {
  messages: ConversationMessage[];
  language: AppLanguage;
  textSize: TextSize;
  activeMessageId: string | null;
  currentIndex: number;
  onReplay: (message: ConversationMessage) => void;
}

export default function ConversationHistory({ messages, language, textSize, activeMessageId, currentIndex, onReplay }: ConversationHistoryProps) {
  const copy = UI_TRANSLATIONS[language];
  const message = messages[currentIndex];
  return <section aria-label={copy.conversationHistory} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)]">
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border)] px-4"><h2 className="font-semibold">{copy.conversationTitle}</h2><span className="font-mono text-xs text-[var(--text-secondary)]">{message ? `${currentIndex + 1} / ${messages.length}` : "0 / 0"}</span></header>
    <div role="log" aria-live="polite" aria-relevant="additions" aria-label={copy.latestMessages} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
      {!message ? <EmptyState /> : <article key={message.id} className={`relative flex max-h-full w-full max-w-3xl flex-col justify-center rounded-3xl border-2 border-white/80 bg-[var(--background)] p-5 shadow-lg sm:p-8 ${message.role === "incoming" ? "border-l-sky-400" : "border-l-emerald-400"}`}>
        <span aria-label={`${currentIndex + 1}`} className="absolute -left-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[var(--surface-elevated)] font-bold">{currentIndex + 1}</span>
        <p className="mb-3 text-sm font-semibold text-[var(--text-secondary)]">{message.role === "incoming" ? copy.incomingMessage : copy.outgoingMessage}</p>
        <p className={`transcript-${textSize} transcript-text max-h-[42dvh] overflow-hidden whitespace-pre-wrap`}>{message.text}</p>
        <button type="button" onClick={() => onReplay(message)} aria-label={`${copy.replayMessage}: ${message.text}`} aria-pressed={activeMessageId === message.id} className="mt-4 flex min-h-12 min-w-12 items-center justify-center self-end rounded-full border border-[var(--border)] text-[var(--text-primary)] focus-visible:ring-2 focus-visible:ring-sky-400"><Volume2 size={20} className={activeMessageId === message.id ? "text-emerald-300" : ""} /></button>
      </article>}
    </div>
  </section>;
}
