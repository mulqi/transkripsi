"use client";

import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import { UI_TRANSLATIONS } from "@/lib/constants";
import Button from "@/components/ui/Button";
import Slider from "@/components/ui/Slider";

interface VoiceSettingsPopoverProps {
  voices: SpeechSynthesisVoice[];
}

export default function VoiceSettingsPopover({
  voices,
}: VoiceSettingsPopoverProps) {
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];
  const voiceGender = useAccessibilityStore((state) => state.voiceGender);
  const setVoiceGender = useAccessibilityStore((state) => state.setVoiceGender);
  const selectedVoiceURI = useAccessibilityStore(
    (state) => state.selectedVoiceURI,
  );
  const setSelectedVoiceURI = useAccessibilityStore(
    (state) => state.setSelectedVoiceURI,
  );
  const speechPitch = useAccessibilityStore((state) => state.speechPitch);
  const setSpeechPitch = useAccessibilityStore(
    (state) => state.setSpeechPitch,
  );

  return (
    <details className="group rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-sky-400">
        {copy.voiceSettings}
        <span aria-hidden="true" className="text-[var(--text-secondary)]">
          +
        </span>
      </summary>
      <div className="flex flex-col gap-4 border-t border-[var(--border)] p-3">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm text-[var(--text-primary)]">
            {copy.voiceGender}
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["female", copy.voiceFemale],
                ["male", copy.voiceMale],
              ] as const
            ).map(([gender, label]) => (
              <Button
                key={gender}
                variant={voiceGender === gender ? "primary" : "secondary"}
                aria-pressed={voiceGender === gender}
                onClick={() => setVoiceGender(gender)}
              >
                {label}
              </Button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="voice-choice"
            className="text-sm text-[var(--text-primary)]"
          >
            {copy.browserVoiceLabel}
          </label>
          <select
            id="voice-choice"
            value={selectedVoiceURI}
            onChange={(event) => setSelectedVoiceURI(event.target.value)}
            className="min-h-12 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <option value="">{copy.browserVoiceAutomatic}</option>
            {voices.map((voice, index) => (
              <option key={`${voice.voiceURI}-${index}`} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          {voices.length === 0 && (
            <p className="text-xs text-[var(--text-secondary)]">
              {copy.browserVoiceUnavailable}
            </p>
          )}
        </div>
        <Slider
          label={copy.voicePitch}
          min={0.5}
          max={1.5}
          step={0.1}
          value={speechPitch}
          valueLabel={speechPitch.toFixed(1)}
          onChange={(event) => setSpeechPitch(Number(event.target.value))}
        />
      </div>
    </details>
  );
}
