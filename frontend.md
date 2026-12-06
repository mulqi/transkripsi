# frontend.md - Arsitektur Teknis & Standar Kode

## 1. Tech Stack

- **Framework:** Next.js (App Router)
- **Bahasa:** TypeScript (Strict Mode aktif)
- **Styling:** Tailwind CSS + `clsx` + `tailwind-merge`
- **State Management:** Zustand (dengan persistensi `localStorage` untuk preferensi pengguna)
- **Ikon & Animasi:** Lucide React & Motion

## 2. Struktur Folder Proyek (Root-Level Feature & Atomic Hybrid)

Seluruh kode sumber ditempatkan langsung di root proyek dengan pemisahan tegas antara routing, komponen UI murni, komponen berbasis fitur, dan logika bisnis.

```text
├── app/                                # Routing & Layout Next.js App Router
│   ├── (dashboard)/                    # Route group utama aplikasi
│   │   ├── layout.tsx                  # Kerangka utama halaman dengan navigasi aksesibel
│   │   └── page.tsx                    # Halaman ruang percakapan dua arah (STT & TTS)
│   ├── api/
│   │   ├── transcribe/route.ts         # Route Handler proxy aman ke Groq Whisper
│   │   └── speak/route.ts              # Route Handler neural TTS dengan fallback jaringan
│   ├── globals.css                     # Token warna CSS variables & aturan aksesibilitas global
│   └── layout.tsx                      # Root layout (konfigurasi font & metadata)
│
├── components/                         # Seluruh komponen antarmuka (React)
│   ├── ui/                             # Komponen atomik murni & reusable (tanpa logika bisnis)
│   │   ├── Button.tsx                  # Tombol dengan target sentuh minimal 48px
│   │   ├── Slider.tsx                  # Penggeser kecepatan suara (TTS rate)
│   │   ├── Badge.tsx                   # Indikator status (Mendengarkan, Berbicara, Siap)
│   │   └── Toggle.tsx                  # Sakelar pengaturan (Kontras tinggi, Getaran)
│   │
│   ├── common/                         # Komponen tata letak & utilitas lintas halaman
│   │   ├── Header.tsx                  # Bilah atas berisi status perangkat & pemilih bahasa
│   │   ├── AccessibilityBar.tsx        # Kontrol cepat ukuran teks & pengaturan suara
│   │   └── EmptyState.tsx              # Panduan awal saat riwayat percakapan masih kosong
│   │
│   └── features/                       # Komponen terisolasi berdasarkan domain fitur
│       ├── speech-to-text/             # Fitur tangkap suara ke teks (untuk teman tunarungu)
│       │   ├── MicController.tsx       # Tombol kontrol mikrofon & pintasan spasi
│       │   ├── LiveWaveform.tsx        # Visualisasi gelombang audio real-time
│       │   └── TranscriptStream.tsx    # Status mendengarkan dan pemrosesan transkrip
│       │
│       ├── text-to-speech/             # Fitur ketik teks ke suara (untuk teman tunawicara)
│       │   ├── QuickPhraseGrid.tsx     # Tombol frasa cepat sekali ketuk
│       │   ├── SpeechComposer.tsx      # Kolom ketik pesan & tombol ucapkan
│       │   └── VoiceSettingsPopover.tsx # Pilihan jenis suara (pria/wanita) & nada
│       │
│       └── conversation/               # Fitur riwayat percakapan dua arah
│           ├── MessageBubble.tsx       # Gelembung pesan (pembeda visual STT vs TTS)
│           └── ConversationHistory.tsx # Kontainer gulir otomatis dengan ARIA live region
│
├── hooks/                              # Custom Hooks (Pemisahan logika & Web APIs)
│   ├── useSpeechRecognition.ts         # MediaRecorder, izin mikrofon, dan pengiriman potongan audio
│   ├── useSpeechSynthesis.ts           # Pemutaran MP3 neural dan fallback SpeechSynthesis
│   └── useAudioVisualizer.ts           # AnalyserNode, visualizer, dan kalibrasi ambang RMS
│
├── lib/                                # Fungsi pembantu murni & konfigurasi statis
│   ├── utils.ts                        # Penggabung kelas Tailwind (cn)
│   └── constants.ts                    # Daftar frasa cepat default & opsi bahasa
│
├── store/                              # Global State Management (Zustand)
│   └── useAccessibilityStore.ts        # Menyimpan ukuran font, kecepatan bicara, dan bahasa
│
└── types/                              # Definisi tipe data TypeScript
    └── conversation.ts                 # Interface Message, SpeakerRole, dan SpeechStatus
```
