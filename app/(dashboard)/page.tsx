"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause } from "lucide-react";
import Header from "@/components/common/Header";
import Button from "@/components/ui/Button";
import ConversationHistory from "@/components/features/conversation/ConversationHistory";
import MicController from "@/components/features/speech-to-text/MicController";
import QuickPhraseGrid from "@/components/features/text-to-speech/QuickPhraseGrid";
import SpeechComposer from "@/components/features/text-to-speech/SpeechComposer";
import { useAudioVisualizer } from "@/hooks/useAudioVisualizer";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { createMessageId } from "@/lib/utils";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import type { ConversationMessage } from "@/types/conversation";

export default function DashboardPage() {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const topSectionRef = useRef<HTMLElement>(null);
  const language = useAccessibilityStore((state) => state.language);
  const textSize = useAccessibilityStore((state) => state.textSize);
  const highContrast = useAccessibilityStore((state) => state.highContrast);
  const keepAwake = useAccessibilityStore((state) => state.keepAwake);
  const hapticFeedback = useAccessibilityStore((state) => state.hapticFeedback);
  const copy = UI_TRANSLATIONS[language];
  const appendIncomingMessage = useCallback(
    (text: string, segmentEndedAt: number) => {
      const transcript = text.trim();
      if (!transcript) return;
      setCurrentIndex((index) => index + 1);

      setMessages((current) => {
        const lastMessage = current.at(-1);
        const continuesPreviousSentence =
          lastMessage?.role === "incoming" &&
          segmentEndedAt - lastMessage.createdAt < 3000 &&
          !/[.!?。！？]["')\]]?$/u.test(lastMessage.text.trim());

        if (continuesPreviousSentence && lastMessage) {
          const separator = /[\s]$/u.test(lastMessage.text) ? "" : " ";
          return [
            ...current.slice(0, -1),
            {
              ...lastMessage,
              text: `${lastMessage.text}${separator}${transcript}`,
              createdAt: segmentEndedAt,
            },
          ];
        }

        return [
          ...current,
          {
            id: createMessageId(),
            text: transcript,
            role: "incoming",
            createdAt: segmentEndedAt,
          },
        ];
      });
    },
    [],
  );

  const recognition = useSpeechRecognition({
    language,
    onFinalTranscript: appendIncomingMessage,
  });
  const { startAuto, startHold, stop: stopRecognition } = recognition;
  const recognitionStateRef = useRef({ isListening: recognition.isListening, mode: recognition.mode });
  useEffect(() => {
    recognitionStateRef.current = { isListening: recognition.isListening, mode: recognition.mode };
  }, [recognition.isListening, recognition.mode]);
  const visualizerLevels = useAudioVisualizer(
    recognition.audioStream,
    recognition.isListening,
    recognition.audioContext,
    recognition.handleAudioFrame,
  );
  const synthesis = useSpeechSynthesis();

  const addOutgoingMessage = useCallback(
    (text: string) => {
      const message: ConversationMessage = {
        id: createMessageId(),
        text: text.trim(),
        role: "outgoing",
        createdAt: Date.now(),
      };
      if (!message.text) return;

      setMessages((current) => [...current, message]);
      setCurrentIndex((current) => current + 1);
      window.requestAnimationFrame(() => topSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      synthesis.speak(message.text, message.id);
    },
    [synthesis],
  );

  const handleSubmit = useCallback(() => {
    if (!draft.trim()) return;
    addOutgoingMessage(draft);
    setDraft("");
  }, [addOutgoingMessage, draft]);

  const handleReplay = useCallback(
    (message: ConversationMessage) => {
      synthesis.speak(message.text, message.id);
    },
    [synthesis],
  );

  useEffect(() => {
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let holdStarted = false;
    let autoWasActive = false;
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (event.type === "keydown") {
        if (!(target instanceof HTMLElement) || target.isContentEditable || target.closest("input, textarea, select, button, [role='button'], [role='switch']")) return;
        if (event.repeat || holdTimer) return;
        event.preventDefault();
        if (hapticFeedback) navigator.vibrate?.(30);
        autoWasActive = recognitionStateRef.current.mode === "auto" && recognitionStateRef.current.isListening;
        holdStarted = false;
        void startHold();
        holdTimer = setTimeout(() => { holdStarted = true; if (hapticFeedback) navigator.vibrate?.([20, 40, 20]); }, 350);
      } else {
        if (!holdTimer) return;
        event.preventDefault();
        clearTimeout(holdTimer);
        holdTimer = null;
        if (holdStarted || autoWasActive) { if (hapticFeedback) navigator.vibrate?.([20, 40, 20]); stopRecognition(); }
        else startAuto();
        autoWasActive = false;
      }
    };
    const handleBlur = () => { const hadPress = holdTimer !== null; if (holdTimer) clearTimeout(holdTimer); holdTimer = null; if (hadPress) stopRecognition(); holdStarted = false; autoWasActive = false; };
    window.addEventListener("keydown", handleShortcut);
    window.addEventListener("keyup", handleShortcut);
    window.addEventListener("blur", handleBlur);
    return () => { window.removeEventListener("keydown", handleShortcut); window.removeEventListener("keyup", handleShortcut); window.removeEventListener("blur", handleBlur); };
  }, [hapticFeedback, startAuto, startHold, stopRecognition]);

  const displayIndex = Math.min(currentIndex, Math.max(0, messages.length - 1));

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${copy.pageTitle} | ${copy.pageSubtitle}`;
  }, [copy.pageSubtitle, copy.pageTitle, language]);

  useEffect(() => {
    void useAccessibilityStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null;
    if (keepAwake && "wakeLock" in navigator) {
      void navigator.wakeLock.request("screen").then((lock) => { sentinel = lock; }).catch(() => undefined);
    }
    return () => { if (sentinel) void sentinel.release(); };
  }, [keepAwake]);

  return (
    <main className={`flex min-h-screen flex-1 flex-col ${highContrast ? "high-contrast" : ""}`}>
      <Header
        isListening={recognition.isListening}
        onClearHistory={() => { setMessages([]); setCurrentIndex(0); }}
      />
      <section ref={topSectionRef} className="flex min-h-[calc(100dvh-4rem)] flex-col gap-5 px-4 py-6 sm:px-6">
        <ConversationHistory
          messages={messages}
          language={language}
          textSize={textSize}
          activeMessageId={synthesis.activeMessageId}
          currentIndex={displayIndex}
          onReplay={handleReplay}
        />
        <div className="flex shrink-0 items-center justify-center gap-6 py-2">
          <button type="button" aria-label={copy.previousMessage} disabled={displayIndex <= 0} onClick={() => setCurrentIndex(Math.max(0, displayIndex - 1))} className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] disabled:opacity-35"><ChevronLeft size={25} /></button>
          <MicController isListening={recognition.isListening} isProcessing={recognition.isProcessing} isSupported={recognition.isSupported} mode={recognition.mode} onStartAuto={startAuto} onStartHold={startHold} onStop={stopRecognition} levels={visualizerLevels} />
          <button type="button" aria-label={copy.nextMessage} disabled={displayIndex >= messages.length - 1} onClick={() => setCurrentIndex(Math.min(messages.length - 1, displayIndex + 1))} className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] disabled:opacity-35"><ChevronRight size={25} /></button>
        </div>
      </section>
      <div className={`flex flex-col gap-3 p-4 sm:gap-4 sm:p-6 transcript-${textSize}`}>
        <div className="grid gap-3 sm:gap-4">
          <section
            aria-labelledby="compose-title"
            className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
          >
            <h2 id="compose-title" className="font-semibold">
              {copy.composeTitle}
            </h2>
            <SpeechComposer
              value={draft}
              onChange={setDraft}
              onSubmit={handleSubmit}
              disabled={!synthesis.isSupported}
            />
            <QuickPhraseGrid
              language={language}
              onSelect={addOutgoingMessage}
            />
            {recognition.errorMessage && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/5 p-3 text-sm leading-6 text-red-200">{recognition.errorMessage}</p>}
            {synthesis.activeMessageId && (
              <Button
                variant="secondary"
                onClick={synthesis.cancel}
                className="self-start"
              >
                <Pause aria-hidden="true" size={16} />
                {copy.stopSpeech}
              </Button>
            )}
            {!synthesis.isSupported && (
              <p role="status" className="text-sm text-amber-200">
                {copy.ttsUnsupported}
              </p>
            )}
            {synthesis.errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-red-400/30 bg-red-400/5 p-3 text-sm leading-6 text-red-200"
              >
                {synthesis.errorMessage}
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
