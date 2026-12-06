"use client";

import { useState } from "react";
import { SlidersHorizontal, HelpCircle, Settings, X } from "lucide-react";
import { UI_TRANSLATIONS } from "@/lib/constants";
import { useAccessibilityStore } from "@/store/useAccessibilityStore";
import Toggle from "@/components/ui/Toggle";
import Slider from "@/components/ui/Slider";

interface HeaderProps {
  isListening: boolean;
  onClearHistory: () => void;
}

type Panel = "accessibility" | "help" | "settings" | null;

export default function Header({ isListening, onClearHistory }: HeaderProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const language = useAccessibilityStore((state) => state.language);
  const copy = UI_TRANSLATIONS[language];
  const textSize = useAccessibilityStore((state) => state.textSize);
  const setTextSize = useAccessibilityStore((state) => state.setTextSize);
  const speechRate = useAccessibilityStore((state) => state.speechRate);
  const setSpeechRate = useAccessibilityStore((state) => state.setSpeechRate);
  const voiceGender = useAccessibilityStore((state) => state.voiceGender);
  const setVoiceGender = useAccessibilityStore((state) => state.setVoiceGender);
  const setLanguage = useAccessibilityStore((state) => state.setLanguage);
  const hapticFeedback = useAccessibilityStore((state) => state.hapticFeedback);
  const setHapticFeedback = useAccessibilityStore((state) => state.setHapticFeedback);
  const highContrast = useAccessibilityStore((state) => state.highContrast);
  const setHighContrast = useAccessibilityStore((state) => state.setHighContrast);
  const keepAwake = useAccessibilityStore((state) => state.keepAwake);
  const setKeepAwake = useAccessibilityStore((state) => state.setKeepAwake);
  const iconButton = "flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] focus-visible:ring-2 focus-visible:ring-sky-400";

  return <>
    <header className="relative flex h-16 shrink-0 items-center px-4">
      <nav aria-label={copy.utilityActions} className="mx-auto flex w-full max-w-md items-center justify-between px-2">
        <button type="button" title={copy.comfortPreferences} className={iconButton} aria-label={copy.comfortPreferences} onClick={() => setPanel("accessibility")}><SlidersHorizontal size={22} /></button>
        <button type="button" className={iconButton} aria-label={copy.helpTitle} onClick={() => setPanel("help")}><HelpCircle size={22} /></button>
        <button type="button" className={iconButton} aria-label={copy.generalSettings} onClick={() => setPanel("settings")}><Settings size={22} /></button>
      </nav>
      <span role="status" aria-label={isListening ? copy.statusListening : copy.micReady} title={isListening ? copy.statusListening : copy.micReady} className={`absolute right-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ring-2 ring-[var(--background)] ${isListening ? "bg-sky-400" : "bg-emerald-400/70"}`} />
    </header>
    {panel && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="settings-title" className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-5 flex items-center justify-between gap-4"><h2 id="settings-title" className="text-lg font-bold">{panel === "accessibility" ? copy.accessibilitySettings : panel === "help" ? copy.helpTitle : copy.generalSettings}</h2><button type="button" className={iconButton} aria-label={copy.close} onClick={() => setPanel(null)}><X size={20} /></button></div>
        {panel === "accessibility" && <div className="divide-y divide-[var(--border)]">
          <Toggle checked={hapticFeedback} onChange={setHapticFeedback} label={copy.hapticFeedback} description={copy.hapticDescription} />
          <Toggle checked={highContrast} onChange={setHighContrast} label={copy.highContrast} description={copy.highContrastDescription} />
          <Toggle checked={keepAwake} onChange={setKeepAwake} label={copy.keepAwake} description={copy.keepAwakeDescription} />
        </div>}
        {panel === "help" && <div className="space-y-4 text-sm leading-6 text-[var(--text-secondary)]"><p>{copy.helpRecord}</p><p>{copy.helpNavigate}</p><p>{copy.helpShortcuts}</p></div>}
        {panel === "settings" && <div className="space-y-5">
          <fieldset><legend className="mb-2 text-sm font-semibold">{copy.textSize}</legend><div className="grid grid-cols-3 gap-2">{(["normal", "large", "xlarge"] as const).map((size, index) => <button key={size} type="button" aria-pressed={textSize === size} onClick={() => setTextSize(size)} className={`min-h-12 rounded-xl border px-2 text-sm ${textSize === size ? "border-sky-300 bg-sky-300/10" : "border-[var(--border)]"}`}>{[copy.textSizeNormal, copy.textSizeLarge, copy.textSizeXLarge][index]}</button>)}</div></fieldset>
          <Slider label={copy.speechRate} min={0.75} max={1.5} step={0.05} value={speechRate} valueLabel={`${speechRate.toFixed(2)}x`} onChange={(event) => setSpeechRate(Number(event.target.value))} />
          <label className="flex flex-col gap-2 text-sm"><span>{copy.voiceGender}</span><select value={voiceGender} onChange={(event) => setVoiceGender(event.target.value as "female" | "male")} className="min-h-12 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3"><option value="female">{copy.voiceFemale}</option><option value="male">{copy.voiceMale}</option></select></label>
          <label className="flex flex-col gap-2 text-sm"><span>{copy.languageLabel}</span><select disabled={isListening} value={language} onChange={(event) => setLanguage(event.target.value as "id-ID" | "en-US")} className="min-h-12 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3"><option value="id-ID">ID</option><option value="en-US">EN</option></select></label>
          <button type="button" onClick={() => { onClearHistory(); setPanel(null); }} className="min-h-12 w-full rounded-xl border border-red-400/50 text-red-200">{copy.clearHistory}</button>
        </div>}
      </section>
    </div>}
  </>;
}
