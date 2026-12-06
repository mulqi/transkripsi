"use client";

import { useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import Button from "@/components/ui/Button";

const HOLD_THRESHOLD_MS = 350;

interface MicControllerProps {
  isListening: boolean;
  isProcessing: boolean;
  isSupported: boolean;
  mode: "auto" | "hold" | null;
  onStartAuto: () => void;
  onStartHold: () => void;
  onStop: () => void;
  levels?: number[];
}

export default function MicController({ isListening, isProcessing, isSupported, mode, onStartAuto, onStartHold, onStop, levels = [] }: MicControllerProps) {
  const language = useAccessibilityStore((state) => state.language);
  const hapticFeedback = useAccessibilityStore((state) => state.hapticFeedback);
  const copy = UI_TRANSLATIONS[language];
  const [holdEngaged, setHoldEngaged] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressStartedAtRef = useRef(0);
  const holdEngagedRef = useRef(false);
  const initialModeRef = useRef<"auto" | "hold" | null>(null);
  const pressSourceRef = useRef<"pointer" | "keyboard" | null>(null);
  const vibrate = (pattern: number | number[]) => {
    if (hapticFeedback && typeof navigator !== "undefined") navigator.vibrate?.(pattern);
  };
  const beginPress = (source: "pointer" | "keyboard") => {
    if (!isSupported || pressSourceRef.current) return;
    pressSourceRef.current = source;
    setIsPressing(true);
    initialModeRef.current = mode;
    pressStartedAtRef.current = Date.now();
    vibrate(30);
    onStartHold();
    timerRef.current = setTimeout(() => {
      holdEngagedRef.current = true;
      setHoldEngaged(true);
      vibrate([20, 40, 20]);
    }, HOLD_THRESHOLD_MS);
  };
  const endPress = (source: "pointer" | "keyboard", cancelled = false) => {
    if (pressSourceRef.current !== source) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    const duration = Date.now() - pressStartedAtRef.current;
    const held = holdEngagedRef.current || duration >= HOLD_THRESHOLD_MS;
    const initialMode = initialModeRef.current;
    pressSourceRef.current = null;
    setIsPressing(false);
    holdEngagedRef.current = false;
    setHoldEngaged(false);
    initialModeRef.current = null;
    if (cancelled) {
      vibrate([20, 40, 20]);
      onStop();
      return;
    }
    if (held) {
      vibrate([20, 40, 20]);
      onStop();
      return;
    }
    if (initialMode === "auto" && isListening) {
      vibrate([20, 40, 20]);
      onStop();
    } else {
      onStartAuto();
    }
  };
  const statusLabel = isProcessing
    ? copy.micProcessing
    : holdEngaged || (mode === "hold" && isListening && !isPressing)
      ? copy.micReleaseToTranscribe
      : mode === "auto" && isListening
        ? copy.micListeningAuto
        : copy.micTapOrHold;

  return <div className="relative z-10 flex min-w-36 select-none flex-col items-center gap-3 text-center touch-manipulation">
    <Button
      type="button"
      variant={isListening ? "danger" : "primary"}
      disabled={!isSupported}
      aria-pressed={isListening}
      aria-keyshortcuts="Space"
      aria-label={statusLabel}
      onPointerDown={(event) => { event.preventDefault(); beginPress("pointer"); }}
      onPointerUp={() => endPress("pointer")}
      onPointerLeave={() => endPress("pointer", true)}
      onPointerCancel={() => endPress("pointer", true)}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => { if (event.code === "Space") { event.preventDefault(); if (!event.repeat) beginPress("keyboard"); } }}
      onKeyUp={(event) => { if (event.code === "Space") { event.preventDefault(); endPress("keyboard"); } }}
      onBlur={() => endPress("keyboard", true)}
      className="h-[84px] w-[84px] select-none rounded-full p-0 touch-manipulation shadow-lg shadow-sky-400/10"
    >
      {isListening ? <MicOff aria-hidden="true" size={26} /> : <Mic aria-hidden="true" size={26} />}
    </Button>
    <div role="status" className="flex min-h-8 items-center justify-center gap-2 text-sm font-semibold">
      {isListening && <span aria-hidden="true" className="flex h-7 items-center gap-1">{levels.slice(0, 7).map((level, index) => <span key={index} className="w-1 rounded-full bg-sky-300 transition-[height]" style={{ height: `${Math.max(5, Math.round(level * 24))}px` }} />)}</span>}
      <span>{statusLabel}</span>
    </div>
    <span className="sr-only">{copy.micShortcut}</span>
  </div>;
}
