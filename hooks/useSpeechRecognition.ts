"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import type { AppLanguage } from "@/types/conversation";

interface UseSpeechRecognitionOptions {
  language: AppLanguage;
  onFinalTranscript: (transcript: string, segmentEndedAt: number) => void;
}

interface TranscriptionResponse {
  text?: unknown;
}

const SILENCE_DURATION_MS = 1600;
const MAX_SEGMENT_DURATION_MS = 12_000;
const MAX_SEGMENT_CUT_GRACE_MS = 1500;
const MIN_SPEECH_DURATION_MS = 300;

const subscribeToSupport = () => () => {};
const getRecorderSupport = () => {
  if (typeof window === "undefined") return true;
  const mediaDevices = Reflect.get(navigator, "mediaDevices");
  return Boolean(
    window.isSecureContext &&
    mediaDevices &&
      Reflect.get(mediaDevices, "getUserMedia") &&
      Reflect.get(window, "MediaRecorder"),
  );
};

function getRecorderOptions(): MediaRecorderOptions | undefined {
  const mimeType = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ].find(
    (candidate) =>
      typeof MediaRecorder.isTypeSupported === "function" &&
      MediaRecorder.isTypeSupported(candidate),
  );
  return mimeType ? { mimeType } : undefined;
}

function getAudioFileName(mimeType: string) {
  if (mimeType.includes("ogg")) return "speech.ogg";
  if (mimeType.includes("mp4")) return "speech.mp4";
  return "speech.webm";
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
}: UseSpeechRecognitionOptions) {
  const copy = UI_TRANSLATIONS[language];
  const isSupported = useSyncExternalStore(
    subscribeToSupport,
    getRecorderSupport,
    () => true,
  );
  const [isListening, setIsListening] = useState(false);
  const [mode, setMode] = useState<"auto" | "hold" | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const startNewSegmentRef = useRef<() => void>(() => {});
  const rotateSegmentRef = useRef<() => void>(() => {});
  const segmentStopPendingRef = useRef(false);
  const shouldListenRef = useRef(false);
  const listenModeRef = useRef<"auto" | "hold">("auto");
  const startRequestIdRef = useRef(0);
  const hasSpokenInCurrentSegmentRef = useRef(false);
  const voiceEvidenceMsRef = useRef(0);
  const lastFrameAtRef = useRef<number | null>(null);
  const previousRmsRef = useRef(0);
  const previousPreviousRmsRef = useRef(0);
  const maxDurationReachedRef = useRef(false);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxDurationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const maxCutGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const pendingTranscriptionsRef = useRef(0);
  const transcriptionQueueRef = useRef<Promise<void>>(Promise.resolve());
  const previousContextRef = useRef("");
  const onFinalTranscriptRef = useRef(onFinalTranscript);
  const mountedRef = useRef(true);

  useEffect(() => {
    onFinalTranscriptRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const clearSegmentationTimers = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (maxDurationTimerRef.current) clearTimeout(maxDurationTimerRef.current);
    if (maxCutGraceTimerRef.current) clearTimeout(maxCutGraceTimerRef.current);
    silenceTimerRef.current = null;
    maxDurationTimerRef.current = null;
    maxCutGraceTimerRef.current = null;
  }, []);

  const resetSegmentSpeechState = useCallback(() => {
    hasSpokenInCurrentSegmentRef.current = false;
    voiceEvidenceMsRef.current = 0;
    lastFrameAtRef.current = null;
    previousRmsRef.current = 0;
    previousPreviousRmsRef.current = 0;
    maxDurationReachedRef.current = false;
  }, []);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed") void context.close();
    if (mountedRef.current) {
      setAudioStream(null);
      setAudioContext(null);
    }
  }, []);

  const transcribeChunk = useCallback(
    (chunks: Blob[], segmentEndedAt: number, recorderMimeType: string) => {
      const audio = new Blob(chunks, {
        type:
          chunks.find((chunk) => chunk.type)?.type ||
          recorderMimeType ||
          "audio/webm",
      });
      if (!audio.size) return;

      pendingTranscriptionsRef.current += 1;
      if (mountedRef.current) {
        setIsProcessing(true);
        setErrorMessage("");
      }

      const request = transcriptionQueueRef.current.then(async () => {
        try {
          const formData = new FormData();
          formData.append("audio", audio, getAudioFileName(audio.type));
          formData.append("language", language.slice(0, 2));
          formData.append(
            "previousContext",
            previousContextRef.current.slice(-150),
          );

          const response = await fetch("/api/transcribe", {
            method: "POST",
            body: formData,
          });
          const result = (await response.json()) as TranscriptionResponse;
          if (!response.ok || typeof result.text !== "string") {
            throw new Error(copy.sttServiceError);
          }

          const transcript = result.text.trim();
          if (transcript && mountedRef.current) {
            previousContextRef.current = `${previousContextRef.current} ${transcript}`
              .trim()
              .slice(-150);
            onFinalTranscriptRef.current(transcript, segmentEndedAt);
          }
        } catch {
          if (mountedRef.current) setErrorMessage(copy.sttServiceError);
        } finally {
          pendingTranscriptionsRef.current -= 1;
          if (mountedRef.current) {
            setIsProcessing(pendingTranscriptionsRef.current > 0);
          }
        }
      });

      transcriptionQueueRef.current = request.catch(() => undefined);
    },
    [copy.sttServiceError, language],
  );

  const startNewSegment = useCallback(() => {
    const stream = streamRef.current;
    if (!shouldListenRef.current || !stream?.active) return;

    clearSegmentationTimers();
    resetSegmentSpeechState();

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, getRecorderOptions());
    } catch {
      shouldListenRef.current = false;
      setMode(null);
      setErrorMessage(copy.micRecordError);
      releaseStream();
      setIsListening(false);
      return;
    }

    const chunks: Blob[] = [];
    recorderRef.current = recorder;
    segmentStopPendingRef.current = false;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => {
      setErrorMessage(copy.micRecordError);
      shouldListenRef.current = false;
      setMode(null);
      clearSegmentationTimers();
      if (recorder.state === "recording") {
        segmentStopPendingRef.current = true;
        recorder.stop();
      }
    };
    recorder.onstart = () => {
      if (mountedRef.current) setIsListening(true);
    };
    recorder.onstop = () => {
      clearSegmentationTimers();
      const segmentEndedAt = Date.now();
      if (hasSpokenInCurrentSegmentRef.current) {
        transcribeChunk(chunks, segmentEndedAt, recorder.mimeType);
      }

      if (recorderRef.current === recorder) recorderRef.current = null;
      segmentStopPendingRef.current = false;
      resetSegmentSpeechState();

      if (shouldListenRef.current && stream.active) {
        startNewSegmentRef.current();
      } else {
        if (mountedRef.current) setIsListening(false);
        releaseStream();
      }
    };

    try {
      recorder.start();
      maxDurationTimerRef.current = setTimeout(() => {
        if (!hasSpokenInCurrentSegmentRef.current) {
          rotateSegmentRef.current();
          return;
        }
        maxDurationReachedRef.current = true;
        maxCutGraceTimerRef.current = setTimeout(
          () => rotateSegmentRef.current(),
          MAX_SEGMENT_CUT_GRACE_MS,
        );
      }, MAX_SEGMENT_DURATION_MS);
    } catch {
      shouldListenRef.current = false;
      setMode(null);
      setErrorMessage(copy.micRecordError);
      if (recorder.state === "recording") recorder.stop();
      else {
        releaseStream();
        setIsListening(false);
      }
    }
  }, [
    clearSegmentationTimers,
    copy.micRecordError,
    releaseStream,
    resetSegmentSpeechState,
    transcribeChunk,
  ]);
  useEffect(() => {
    startNewSegmentRef.current = startNewSegment;
  }, [startNewSegment]);

  const rotateSegment = useCallback(() => {
    clearSegmentationTimers();
    const recorder = recorderRef.current;
    if (segmentStopPendingRef.current) return;
    if (recorder?.state === "recording") {
      try {
        segmentStopPendingRef.current = true;
        recorder.stop();
      } catch {
        setErrorMessage(copy.micStopError);
        shouldListenRef.current = false;
        releaseStream();
        setIsListening(false);
      }
      return;
    }

    if (shouldListenRef.current) {
      startNewSegment();
    } else {
      releaseStream();
    }
  }, [
    clearSegmentationTimers,
    copy.micStopError,
    releaseStream,
    startNewSegment,
  ]);
  useEffect(() => {
    rotateSegmentRef.current = rotateSegment;
  }, [rotateSegment]);

  const handleAudioFrame = useCallback(
    (rms: number, speechThreshold: number, timestamp: number) => {
      const previousFrameAt = lastFrameAtRef.current;
      const elapsed =
        previousFrameAt === null
          ? 0
          : Math.min(timestamp - previousFrameAt, 100);
      lastFrameAtRef.current = timestamp;

      const voiced = rms >= speechThreshold;
      if (voiced) {
        voiceEvidenceMsRef.current += elapsed;
        if (voiceEvidenceMsRef.current >= MIN_SPEECH_DURATION_MS) {
          hasSpokenInCurrentSegmentRef.current = true;
        }
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      } else {
        voiceEvidenceMsRef.current = Math.max(
          0,
          voiceEvidenceMsRef.current - elapsed * 0.5,
        );

        if (
          listenModeRef.current === "auto" &&
          hasSpokenInCurrentSegmentRef.current &&
          !silenceTimerRef.current
        ) {
          silenceTimerRef.current = setTimeout(
            rotateSegment,
            SILENCE_DURATION_MS,
          );
        }
      }

      if (
        maxDurationReachedRef.current &&
        hasSpokenInCurrentSegmentRef.current
      ) {
        const previousRms = previousRmsRef.current;
        const previousPreviousRms = previousPreviousRmsRef.current;
        const foundLowPoint =
          rms < speechThreshold * 1.35 ||
          (previousRms <= previousPreviousRms &&
            previousRms < rms &&
            previousRms < speechThreshold * 1.8);
        if (foundLowPoint) {
          rotateSegment();
        }
      }

      previousPreviousRmsRef.current = previousRmsRef.current;
      previousRmsRef.current = rms;
    },
    [rotateSegment],
  );

  const start = useCallback(async (listenMode: "auto" | "hold" = "auto") => {
    if (!isSupported) return;
    if (shouldListenRef.current) {
      if (listenMode === "hold") {
        listenModeRef.current = "hold";
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      listenModeRef.current = listenMode;
      setMode(listenMode);
      return;
    }

    shouldListenRef.current = true;
    listenModeRef.current = listenMode;
    setMode(listenMode);
    setErrorMessage("");
    const requestId = ++startRequestIdRef.current;

    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error(copy.microphoneRequiresHttps);
      }

      const AudioContextConstructor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextConstructor) {
        throw new Error(copy.micUnsupported);
      }

      const context = new AudioContextConstructor();
      audioContextRef.current = context;
      await context.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (requestId !== startRequestIdRef.current || !shouldListenRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setAudioStream(stream);
      setAudioContext(context);
      previousContextRef.current = "";
      startNewSegment();
    } catch (error) {
      shouldListenRef.current = false;
      setMode(null);
      if (
        error instanceof Error &&
        error.message === copy.microphoneRequiresHttps
      ) {
        setErrorMessage(copy.microphoneRequiresHttps);
        releaseStream();
        return;
      }
      const name = error instanceof DOMException ? error.name : "";
      setErrorMessage(
        error instanceof Error && error.message === copy.micUnsupported
          ? copy.micUnsupported
          : name === "NotAllowedError" || name === "PermissionDeniedError"
            ? copy.micPermissionDenied
            : name === "NotFoundError"
              ? copy.micNotFound
              : copy.micAccessError,
      );
      releaseStream();
    }
  }, [
    copy.micAccessError,
    copy.micNotFound,
    copy.micPermissionDenied,
    copy.microphoneRequiresHttps,
    copy.micUnsupported,
    isSupported,
    releaseStream,
    startNewSegment,
  ]);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    setMode(null);
    startRequestIdRef.current += 1;
    clearSegmentationTimers();
    const recorder = recorderRef.current;

    if (recorder?.state === "recording") {
      try {
        segmentStopPendingRef.current = true;
        recorder.stop();
      } catch {
        setErrorMessage(copy.micStopError);
        releaseStream();
        setIsListening(false);
      }
    } else if (!segmentStopPendingRef.current) {
      releaseStream();
      setIsListening(false);
    }
  }, [clearSegmentationTimers, copy.micStopError, releaseStream]);

  const toggle = useCallback(() => {
    if (shouldListenRef.current) {
      stop();
    } else {
      void start();
    }
  }, [start, stop]);

  const startAuto = useCallback(() => { void start("auto"); }, [start]);
  const startHold = useCallback(() => { void start("hold"); }, [start]);

  const requiresSecureMicrophone =
    typeof window !== "undefined" &&
    (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      shouldListenRef.current = false;
      startRequestIdRef.current += 1;
      clearSegmentationTimers();
      const recorder = recorderRef.current;
      if (recorder?.state === "recording") {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        recorder.onstart = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      const context = audioContextRef.current;
      audioContextRef.current = null;
      if (context && context.state !== "closed") void context.close();
    };
  }, [clearSegmentationTimers]);

  return {
    isSupported,
    isListening,
    mode,
    isProcessing,
    errorMessage:
      errorMessage ||
      (requiresSecureMicrophone
        ? copy.microphoneRequiresHttps
        : !isSupported
          ? copy.micUnsupported
          : ""),
    audioStream,
    audioContext,
    start,
    startAuto,
    startHold,
    stop,
    toggle,
    handleAudioFrame,
  };
}
