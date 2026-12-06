"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AppLanguage,
  TextSize,
  VoiceGender,
} from "@/types/conversation";

interface AccessibilityState {
  textSize: TextSize;
  language: AppLanguage;
  speechRate: number;
  speechPitch: number;
  selectedVoiceURI: string;
  voiceGender: VoiceGender;
  hapticFeedback: boolean;
  highContrast: boolean;
  keepAwake: boolean;
  setTextSize: (textSize: TextSize) => void;
  setLanguage: (language: AppLanguage) => void;
  setSpeechRate: (speechRate: number) => void;
  setSpeechPitch: (speechPitch: number) => void;
  setSelectedVoiceURI: (selectedVoiceURI: string) => void;
  setVoiceGender: (voiceGender: VoiceGender) => void;
  setHapticFeedback: (hapticFeedback: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
  setKeepAwake: (keepAwake: boolean) => void;
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      textSize: "normal",
      language: "id-ID",
      speechRate: 1,
      speechPitch: 1,
      selectedVoiceURI: "",
      voiceGender: "female",
      hapticFeedback: false,
      highContrast: false,
      keepAwake: false,
      setTextSize: (textSize) => set({ textSize }),
      setLanguage: (language) => set({ language }),
      setSpeechRate: (speechRate) => set({ speechRate }),
      setSpeechPitch: (speechPitch) => set({ speechPitch }),
      setSelectedVoiceURI: (selectedVoiceURI) => set({ selectedVoiceURI }),
      setVoiceGender: (voiceGender) => set({ voiceGender }),
      setHapticFeedback: (hapticFeedback) => set({ hapticFeedback }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setKeepAwake: (keepAwake) => set({ keepAwake }),
    }),
    {
      name: "ruang-bicara-accessibility",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        textSize: state.textSize,
        language: state.language,
        speechRate: state.speechRate,
        speechPitch: state.speechPitch,
        selectedVoiceURI: state.selectedVoiceURI,
        voiceGender: state.voiceGender,
        hapticFeedback: state.hapticFeedback,
        highContrast: state.highContrast,
        keepAwake: state.keepAwake,
      }),
    },
  ),
);
