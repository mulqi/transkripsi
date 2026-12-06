"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";

const subscribeToSupport = () => () => {};
const getAudioSupport = () =>
  typeof window === "undefined" ||
  typeof Reflect.get(window, "Audio") === "function";

export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isSupported = useSyncExternalStore(
    subscribeToSupport,
    getAudioSupport,
    () => true,
  );

  const speechRate = useAccessibilityStore((state) => state.speechRate);
  const speechPitch = useAccessibilityStore((state) => state.speechPitch);
  const voiceGender = useAccessibilityStore((state) => state.voiceGender);
  const selectedVoiceURI = useAccessibilityStore(
    (state) => state.selectedVoiceURI,
  );
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];
  const hapticFeedback = useAccessibilityStore((state) => state.hapticFeedback);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const fallbackStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const releaseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackStartTimerRef.current) {
      clearTimeout(fallbackStartTimerRef.current);
      fallbackStartTimerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    requestIdRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    clearFallbackTimer();
    releaseAudio();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveMessageId(null);
    setIsSpeaking(false);
  }, [clearFallbackTimer, releaseAudio]);

  const speak = useCallback(
    (text: string, messageId: string) => {
      const normalizedText = text.trim();
      if (!normalizedText || !isSupported) return;

      requestIdRef.current += 1;
      const requestId = requestIdRef.current;
      controllerRef.current?.abort();
      controllerRef.current = null;
      clearFallbackTimer();
      releaseAudio();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      setActiveMessageId(null);
      setIsSpeaking(false);
      setErrorMessage("");

      const controller = new AbortController();
      controllerRef.current = controller;
      let fallbackStarted = false;

      const finish = () => {
        if (requestId !== requestIdRef.current) return;
        clearFallbackTimer();
        releaseAudio();
        setActiveMessageId(null);
        setIsSpeaking(false);
      };

      const markStarted = () => {
        if (requestId !== requestIdRef.current) return;
        clearFallbackTimer();
        setActiveMessageId(messageId);
        setIsSpeaking(true);
        setErrorMessage("");
        if (hapticFeedback && "vibrate" in navigator) navigator.vibrate(35);
      };

      const startBrowserFallback = async () => {
        if (fallbackStarted || requestId !== requestIdRef.current) return;
        fallbackStarted = true;
        releaseAudio();
        setActiveMessageId(null);
        setIsSpeaking(false);

        if (!("speechSynthesis" in window)) {
          setErrorMessage(copy.ttsFallbackUnsupported);
          return;
        }

        try {
          window.speechSynthesis.cancel();
          await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
          if (requestId !== requestIdRef.current) return;

          const utterance = new SpeechSynthesisUtterance(normalizedText);
          utterance.lang = language;
          utterance.rate = speechRate;
          utterance.pitch = speechPitch;
          const voice =
            window.speechSynthesis
              .getVoices()
              .find((item) => item.voiceURI === selectedVoiceURI) ??
            window.speechSynthesis
              .getVoices()
              .find((item) =>
                item.lang.toLowerCase().startsWith(language.toLowerCase()),
              );
          if (voice) utterance.voice = voice;

          utterance.onstart = markStarted;
          utterance.onend = () => {
            if (requestId !== requestIdRef.current) return;
            finish();
            if (hapticFeedback && "vibrate" in navigator) {
              navigator.vibrate(20);
            }
          };
          utterance.onerror = () => {
            if (requestId !== requestIdRef.current) return;
            setErrorMessage(copy.ttsFallbackError);
            finish();
          };

          fallbackStartTimerRef.current = setTimeout(() => {
            if (requestId !== requestIdRef.current) return;
            requestIdRef.current += 1;
            clearFallbackTimer();
            window.speechSynthesis.cancel();
            setErrorMessage(copy.ttsFallbackDidNotStart);
            setActiveMessageId(null);
            setIsSpeaking(false);
          }, 4000);
          window.speechSynthesis.speak(utterance);
        } catch {
          if (requestId === requestIdRef.current) {
            setErrorMessage(
              copy.ttsFallbackError,
            );
            finish();
          }
        }
      };

      void (async () => {
        try {
          const response = await fetch("/api/speak", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: normalizedText,
              lang: language,
              gender: voiceGender,
            }),
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Layanan suara gagal (HTTP ${response.status}).`);
          }

          const audioBlob = await response.blob();
          if (!audioBlob.size) throw new Error("Audio yang diterima kosong.");
          if (requestId !== requestIdRef.current) return;

          const objectUrl = URL.createObjectURL(audioBlob);
          objectUrlRef.current = objectUrl;
          const audio = new Audio(objectUrl);
          audio.playbackRate = speechRate;
          audioRef.current = audio;
          audio.onplay = markStarted;
          audio.onended = () => {
            finish();
            if (hapticFeedback && "vibrate" in navigator) {
              navigator.vibrate(20);
            }
          };
          audio.onerror = () => {
            void startBrowserFallback();
          };

          await audio.play();
        } catch {
          if (requestId === requestIdRef.current) {
            await startBrowserFallback();
          }
        }
      })();
    },
    [
      clearFallbackTimer,
      copy.ttsFallbackDidNotStart,
      copy.ttsFallbackError,
      copy.ttsFallbackUnsupported,
      hapticFeedback,
      isSupported,
      language,
      releaseAudio,
      selectedVoiceURI,
      speechPitch,
      speechRate,
      voiceGender,
    ],
  );

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const updateVoices = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    const timer = window.setTimeout(updateVoices, 0);

    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
      cancel();
    };
  }, [cancel]);

  return {
    voices,
    activeMessageId,
    isSpeaking,
    isSupported,
    errorMessage,
    speak,
    cancel,
  };
}
