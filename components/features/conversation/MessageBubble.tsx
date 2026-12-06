"use client";

import { Volume2 } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { formatMessageTime } from "@/lib/utils";
import type {
  AppLanguage,
  ConversationMessage,
} from "@/types/conversation";
import Button from "@/components/ui/Button";

interface MessageBubbleProps {
  message: ConversationMessage;
  language: AppLanguage;
  textSize: string;
  isSpeaking: boolean;
  onReplay: (message: ConversationMessage) => void;
}

export default function MessageBubble({
  message,
  language,
  textSize,
  isSpeaking,
  onReplay,
}: MessageBubbleProps) {
  const isIncoming = message.role === "incoming";
  const copy = UI_TRANSLATIONS[language];

  return (
    <article
      aria-label={
        isIncoming ? copy.incomingMessageLabel : copy.outgoingMessageLabel
      }
      className={`flex w-full ${isIncoming ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`w-fit max-w-[92%] rounded-2xl border p-3 sm:max-w-[80%] ${
          isIncoming
            ? "border-sky-400/30 bg-sky-400/5"
            : "border-emerald-400/30 bg-emerald-400/5"
        } ${`transcript-${textSize}`}`}
      >
        <p className="mb-1 text-xs font-semibold text-[var(--text-secondary)]">
          {isIncoming ? copy.incomingMessage : copy.outgoingMessage}
        </p>
        <p className="transcript-text whitespace-pre-wrap">{message.text}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <time
            className="font-mono text-[11px] text-[var(--text-secondary)]"
            dateTime={new Date(message.createdAt).toISOString()}
          >
            {formatMessageTime(message.createdAt, language)}
          </time>
          <Button
            variant="ghost"
            onClick={() => onReplay(message)}
            aria-label={`${copy.replayMessage}: ${message.text}`}
            aria-pressed={isSpeaking}
            className="min-h-12 min-w-12 px-2"
          >
            <Volume2
              aria-hidden="true"
              size={17}
              className={isSpeaking ? "text-emerald-300" : ""}
            />
            <span className="sr-only">
              {isSpeaking ? copy.replayingMessage : copy.replayMessage}
            </span>
          </Button>
        </div>
      </div>
    </article>
  );
}
