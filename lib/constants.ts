import type { AppLanguage, VoiceGender } from "@/types/conversation";

export const APP_LANGUAGES: ReadonlyArray<{
  value: AppLanguage;
  label: string;
  shortLabel: string;
}> = [
  { value: "id-ID", label: "Bahasa Indonesia", shortLabel: "ID" },
  { value: "en-US", label: "English", shortLabel: "EN" },
];

export const QUICK_PHRASES = [
  {
    id: "repeat",
    labels: { "id-ID": "Tolong ulangi", "en-US": "Please repeat that" },
  },
  {
    id: "slower",
    labels: { "id-ID": "Tolong bicara lebih pelan", "en-US": "Please speak slower" },
  },
  {
    id: "text-to-speech",
    labels: {
      "id-ID": "Saya menggunakan aplikasi teks ke suara",
      "en-US": "I use a text-to-speech app",
    },
  },
  {
    id: "thank-you",
    labels: { "id-ID": "Terima kasih", "en-US": "Thank you" },
  },
  {
    id: "yes",
    labels: { "id-ID": "Ya", "en-US": "Yes" },
  },
  {
    id: "no",
    labels: { "id-ID": "Tidak", "en-US": "No" },
  },
  {
    id: "help",
    labels: { "id-ID": "Saya perlu bantuan", "en-US": "I need help" },
  },
  {
    id: "wait",
    labels: { "id-ID": "Mohon tunggu sebentar", "en-US": "Please wait a moment" },
  },
] as const;

export const NEURAL_VOICES: Record<
  AppLanguage,
  Record<VoiceGender, string>
> = {
  "id-ID": {
    female: "id-ID-GadisNeural",
    male: "id-ID-ArdiNeural",
  },
  "en-US": {
    female: "en-US-JennyNeural",
    male: "en-US-GuyNeural",
  },
};

export interface UiTranslation {
  utilityActions: string;
  comfortPreferences: string;
  helpTitle: string;
  generalSettings: string;
  close: string;
  highContrast: string;
  highContrastDescription: string;
  keepAwake: string;
  keepAwakeDescription: string;
  helpRecord: string;
  helpNavigate: string;
  helpShortcuts: string;
  previousMessage: string;
  nextMessage: string;
  pageTitle: string;
  pageSubtitle: string;
  languageLabel: string;
  languageChangeHint: string;
  statusReady: string;
  statusListening: string;
  statusProcessing: string;
  statusSpeaking: string;
  statusAttention: string;
  accessibilitySettings: string;
  textSize: string;
  textSizeNormal: string;
  textSizeLarge: string;
  textSizeXLarge: string;
  speechRate: string;
  hapticFeedback: string;
  hapticDescription: string;
  conversationHistory: string;
  conversationTitle: string;
  conversationCount: string;
  clearHistory: string;
  latestMessages: string;
  captureTitle: string;
  composeTitle: string;
  quickPhrases: string;
  messageInputLabel: string;
  messagePlaceholder: string;
  characterCount: string;
  speak: string;
  speakButtonLabel: string;
  stopSpeech: string;
  micReady: string;
  micTapToSpeak: string;
  micTapOrHold: string;
  micListeningAuto: string;
  micReleaseToTranscribe: string;
  micListening: string;
  micProcessing: string;
  micStart: string;
  micStop: string;
  micShortcut: string;
  micUnsupported: string;
  microphoneRequiresHttps: string;
  micPermissionDenied: string;
  micNotFound: string;
  micAccessError: string;
  micRecordError: string;
  micStopError: string;
  micChunkError: string;
  sttServiceError: string;
  sttResponseError: string;
  transcriptProcessingDescription: string;
  transcriptListeningDescription: string;
  transcriptReadyDescription: string;
  waveformActive: string;
  waveformInactive: string;
  incomingMessage: string;
  outgoingMessage: string;
  incomingMessageLabel: string;
  outgoingMessageLabel: string;
  replayMessage: string;
  replayingMessage: string;
  emptyTitle: string;
  emptyDescription: string;
  voiceSettings: string;
  voiceGender: string;
  voiceFemale: string;
  voiceMale: string;
  browserVoiceLabel: string;
  browserVoiceAutomatic: string;
  browserVoiceUnavailable: string;
  voicePitch: string;
  ttsUnsupported: string;
  ttsServiceError: string;
  ttsFallbackUnsupported: string;
  ttsFallbackError: string;
  ttsFallbackDidNotStart: string;
}

export const UI_TRANSLATIONS: Record<AppLanguage, UiTranslation> = {
  "id-ID": {
    utilityActions: "Menu utama",
    comfortPreferences: "Preferensi Kenyamanan & Respons",
    helpTitle: "Panduan penggunaan",
    generalSettings: "Pengaturan umum dan audio",
    close: "Tutup",
    highContrast: "Mode kontras tinggi",
    highContrastDescription: "Pertegas batas kartu dan teks",
    keepAwake: "Simpan layar tetap menyala",
    keepAwakeDescription: "Cegah layar mati selama aplikasi digunakan",
    helpRecord: "Rekam suara: ketuk tombol mikrofon atau tekan Spasi untuk mulai dan berhenti.",
    helpNavigate: "Navigasi pesan: gunakan tombol panah kiri dan kanan untuk berpindah pesan.",
    helpShortcuts: "Pintasan: Spasi mengaktifkan mikrofon saat fokus tidak berada di kolom isian atau tombol.",
    previousMessage: "Pesan sebelumnya",
    nextMessage: "Pesan berikutnya",
    pageTitle: "Ruang Bicara",
    pageSubtitle: "Komunikasi dua arah",
    languageLabel: "Bahasa aplikasi dan pengenalan suara",
    languageChangeHint: "Hentikan mikrofon sebelum mengubah bahasa.",
    statusReady: "Siap",
    statusListening: "Mendengarkan...",
    statusProcessing: "Memproses teks...",
    statusSpeaking: "Sedang berbicara",
    statusAttention: "Perlu perhatian",
    accessibilitySettings: "Pengaturan aksesibilitas",
    textSize: "Ukuran teks",
    textSizeNormal: "Normal",
    textSizeLarge: "Besar",
    textSizeXLarge: "Ekstra besar",
    speechRate: "Kecepatan suara",
    hapticFeedback: "Umpan balik getar",
    hapticDescription: "Getaran singkat saat suara mulai dan selesai",
    conversationHistory: "Riwayat percakapan",
    conversationTitle: "Percakapan",
    conversationCount: "{count} pesan",
    clearHistory: "Hapus riwayat",
    latestMessages: "Pesan percakapan terbaru",
    captureTitle: "Tangkap suara",
    composeTitle: "Ketik untuk berbicara",
    quickPhrases: "Frasa cepat",
    messageInputLabel: "Ketik pesan untuk diucapkan",
    messagePlaceholder: "Tulis pesan Anda...",
    characterCount: "{count}/1000 karakter",
    speak: "Ucapkan",
    speakButtonLabel: "Kirim dan ucapkan pesan",
    stopSpeech: "Berhenti",
    micReady: "Siap",
    micTapToSpeak: "Tekan untuk bicara",
    micTapOrHold: "Ketuk atau tahan untuk bicara",
    micListeningAuto: "Mendengarkan otomatis...",
    micReleaseToTranscribe: "Lepas untuk transkripsi",
    micListening: "Mendengarkan...",
    micProcessing: "Memproses teks...",
    micStart: "Mulai mikrofon",
    micStop: "Berhenti",
    micShortcut: "Tekan Spasi saat tidak mengetik untuk mulai atau berhenti",
    micUnsupported: "Perekaman audio tidak didukung browser",
    microphoneRequiresHttps: "Akses mikrofon membutuhkan koneksi HTTPS.",
    micPermissionDenied:
      "Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser.",
    micNotFound: "Mikrofon tidak ditemukan. Periksa perangkat audio Anda.",
    micAccessError: "Mikrofon tidak dapat diakses. Periksa izin dan coba lagi.",
    micRecordError: "Perekaman audio terhenti. Periksa mikrofon lalu coba lagi.",
    micStopError: "Perekaman audio tidak dapat dihentikan dengan benar.",
    micChunkError: "Potongan audio tidak dapat diproses. Silakan coba lagi.",
    sttServiceError: "Transkripsi gagal. Periksa koneksi internet lalu coba lagi.",
    sttResponseError: "Respons transkripsi tidak valid.",
    transcriptProcessingDescription: "Audio dikirim untuk ditranskripsikan.",
    transcriptListeningDescription:
      "Mulai berbicara. Teks akan muncul setelah jeda.",
    transcriptReadyDescription:
      "Tekan tombol mikrofon atau Spasi untuk mulai.",
    waveformActive: "Visualisasi tingkat suara langsung",
    waveformInactive: "Visualisasi suara tidak aktif",
    incomingMessage: "Suara masuk",
    outgoingMessage: "Teks ke suara",
    incomingMessageLabel: "Transkrip suara masuk",
    outgoingMessageLabel: "Pesan yang diucapkan",
    replayMessage: "Putar ulang",
    replayingMessage: "Sedang dibacakan",
    emptyTitle: "Percakapan dimulai di sini",
    emptyDescription:
      "Nyalakan mikrofon untuk mengubah suara menjadi teks, atau ketik pesan untuk dibacakan.",
    voiceSettings: "Pengaturan suara",
    voiceGender: "Karakter suara",
    voiceFemale: "Wanita",
    voiceMale: "Pria",
    browserVoiceLabel: "Suara cadangan browser",
    browserVoiceAutomatic: "Otomatis sesuai bahasa",
    browserVoiceUnavailable: "Daftar suara belum tersedia di browser ini.",
    voicePitch: "Nada suara",
    ttsUnsupported: "Fitur pembacaan suara tidak didukung browser ini.",
    ttsServiceError: "Audio tidak dapat dibuat. Periksa koneksi lalu coba lagi.",
    ttsFallbackUnsupported:
      "Audio neural gagal diputar dan suara cadangan tidak didukung browser.",
    ttsFallbackError:
      "Audio neural gagal diputar dan suara cadangan juga gagal.",
    ttsFallbackDidNotStart:
      "Audio neural gagal diputar dan browser tidak memulai suara cadangan.",
  },
  "en-US": {
    utilityActions: "Main menu",
    comfortPreferences: "Comfort & Feedback Preferences",
    helpTitle: "Quick guide",
    generalSettings: "General and audio settings",
    close: "Close",
    highContrast: "High contrast mode",
    highContrastDescription: "Strengthen card borders and text",
    keepAwake: "Keep screen awake",
    keepAwakeDescription: "Prevent the screen from sleeping while using the app",
    helpRecord: "Record speech: tap the microphone or press Space to start and stop.",
    helpNavigate: "Navigate messages: use the left and right arrow buttons to move between messages.",
    helpShortcuts: "Shortcut: Space toggles the microphone when focus is outside a field or button.",
    previousMessage: "Previous message",
    nextMessage: "Next message",
    pageTitle: "Talk Space",
    pageSubtitle: "Two-way communication",
    languageLabel: "App and speech recognition language",
    languageChangeHint: "Stop the microphone before changing the language.",
    statusReady: "Ready",
    statusListening: "Listening...",
    statusProcessing: "Processing text...",
    statusSpeaking: "Speaking",
    statusAttention: "Needs attention",
    accessibilitySettings: "Accessibility settings",
    textSize: "Text size",
    textSizeNormal: "Normal",
    textSizeLarge: "Large",
    textSizeXLarge: "Extra large",
    speechRate: "Speech rate",
    hapticFeedback: "Haptic feedback",
    hapticDescription: "Short vibration when speech starts and ends",
    conversationHistory: "Conversation history",
    conversationTitle: "Conversation",
    conversationCount: "{count} messages",
    clearHistory: "Clear history",
    latestMessages: "Recent conversation messages",
    captureTitle: "Capture speech",
    composeTitle: "Type to speak",
    quickPhrases: "Quick phrases",
    messageInputLabel: "Type a message to speak",
    messagePlaceholder: "Write your message...",
    characterCount: "{count}/1000 characters",
    speak: "Speak",
    speakButtonLabel: "Send and speak message",
    stopSpeech: "Stop",
    micReady: "Ready",
    micTapToSpeak: "Tap to speak",
    micTapOrHold: "Tap or hold to speak",
    micListeningAuto: "Listening automatically...",
    micReleaseToTranscribe: "Release to transcribe",
    micListening: "Listening...",
    micProcessing: "Transcribing...",
    micStart: "Start microphone",
    micStop: "Stop",
    micShortcut: "Press Space when not typing to start or stop",
    micUnsupported: "Audio recording is not supported by this browser",
    microphoneRequiresHttps: "Microphone access requires an HTTPS connection.",
    micPermissionDenied:
      "Microphone permission was denied. Allow microphone access in browser settings.",
    micNotFound: "Microphone not found. Check your audio device.",
    micAccessError: "Microphone access failed. Check permission and try again.",
    micRecordError: "Audio recording stopped. Check the microphone and try again.",
    micStopError: "Audio recording could not be stopped correctly.",
    micChunkError: "The audio segment could not be processed. Please try again.",
    sttServiceError: "Transcription failed. Check your connection and try again.",
    sttResponseError: "The transcription response is invalid.",
    transcriptProcessingDescription: "Sending audio for transcription.",
    transcriptListeningDescription:
      "Start speaking. Text appears after a pause.",
    transcriptReadyDescription:
      "Press the microphone button or Space to start.",
    waveformActive: "Live audio level visualization",
    waveformInactive: "Audio visualization is inactive",
    incomingMessage: "Incoming speech",
    outgoingMessage: "Text to speech",
    incomingMessageLabel: "Incoming speech transcript",
    outgoingMessageLabel: "Spoken message",
    replayMessage: "Replay",
    replayingMessage: "Speaking now",
    emptyTitle: "Your conversation starts here",
    emptyDescription:
      "Turn on the microphone to transcribe speech, or type a message to have it spoken.",
    voiceSettings: "Voice settings",
    voiceGender: "Voice character",
    voiceFemale: "Female",
    voiceMale: "Male",
    browserVoiceLabel: "Browser fallback voice",
    browserVoiceAutomatic: "Automatic for language",
    browserVoiceUnavailable: "No browser voices are available.",
    voicePitch: "Voice pitch",
    ttsUnsupported: "Speech playback is not supported by this browser.",
    ttsServiceError: "Audio could not be generated. Check your connection and try again.",
    ttsFallbackUnsupported:
      "Neural audio failed and browser fallback speech is not supported.",
    ttsFallbackError:
      "Neural audio failed and browser fallback speech also failed.",
    ttsFallbackDidNotStart:
      "Neural audio failed and the browser did not start fallback speech.",
  },
};
