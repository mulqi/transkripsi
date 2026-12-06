# DESIGN.MD - Sistem Desain & Panduan Antarmuka

## 1. Filosofi Desain

Antarmuka dirancang dengan prinsip **Calm & High-Legibility Utility**. Fokus utama adalah mengurangi beban kognitif dan kelelahan mata, sekaligus memberikan umpan balik visual yang tegas untuk setiap interaksi audio. Tata letak menghindari dekorasi tidak perlu dan mengutamakan hierarki informasi yang jelas.

## 2. Palet Warna (Deep Slate & Soft Sage)

Menggunakan nuansa gelap yang sejuk (bukan hitam pekat `#000000`) untuk mencegah efek _halation_ (teks berpendar) pada layar OLED/LED.

- **Background Utama:** `#0F1419` (Deep Slate Charcoal)
- **Surface / Card:** `#171E26` (Muted Navy Slate)
- **Surface Elevated / Hover:** `#1F2833` (Elevated Slate)
- **Border / Divider:** `#2A3542` (Subtle Steel Border)
- **Primary Accent (Aksi Utama / Mic Aktif):** `#38BDF8` (Calm Sky Blue - Kontras tinggi)
- **Secondary Accent (Status Bicara / TTS):** `#34D399` (Soft Mint Emerald)
- **Semantic Danger (Stop / Error):** `#F87171` (Muted Coral Red)
- **Text Primary:** `#F1F5F9` (Off-White Slate - Rasio kontras > 12:1)
- **Text Secondary:** `#94A3B8` (Cool Muted Gray - Rasio kontras > 5.5:1)

## 3. Tipografi & Skala Aksesibilitas

- **Font Utama:** `Plus Jakarta Sans` atau `Inter` (Keterbacaan huruf tinggi, membedakan karakter mirip seperti `I`, `l`, dan `1`).
- **Font Monospace (Timestamp / Indikator Status):** `JetBrains Mono`.
- **Skala Teks Dinamis:** Pengguna dapat mengubah skala ukuran teks transkrip langsung dari bilah atas tanpa merusak tata letak:
  - Normal: `18px` (line-height `1.6`)
  - Besar: `24px` (line-height `1.6`)
  - Ekstra Besar: `32px` (line-height `1.5`)

## 4. Tata Letak (Split-Focus Workspace)

Tata letak menggunakan struktur grid asimetris di desktop dan bertumpuk (_bottom-anchored_) di perangkat seluler agar mudah dijangkau satu tangan:

1. **Top Utility Bar (Tinggi 64px):** Berisi indikator koneksi mikrofon, pemilih bahasa (ID/EN), dan kontrol ukuran font serta kecepatan suara.
2. **Main Conversation Canvas (Area Tengah):** Menampilkan riwayat percakapan dua arah secara kronologis. Pesan dari suara masuk (STT) rata kiri dengan aksen biru; pesan yang diketik untuk diucapkan (TTS) rata kanan dengan aksen hijau mint.
3. **Dual Action Dock (Area Bawah):**
   - **Sisi Kiri:** Tombol mikrofon besar dengan visualizer gelombang suara langsung.
   - **Sisi Kanan:** Kolom input teks cepat disertai tombol _Quick Phrases_ (frasa darurat/sehari-hari seperti "Tolong ulangi", "Saya menggunakan aplikasi teks ke suara").

## 5. Prinsip Anti-Clutter & Aksesibilitas

- **Target Sentuh Minimum:** Semua tombol interaktif memiliki ukuran minimal `48x48px` dengan jarak antar elemen minimal `8px`.
- **Umpan Balik Multi-Sensori:** Setiap perubahan status (mulai merekam, selesai berbicara) disertai perubahan ikon, label teks eksplisit, warna border, dan opsional getaran perangkat (`navigator.vibrate`).
- **Fokus Keyboard Jelas:** Menggunakan `focus-visible:ring-2 focus-visible:ring-sky-400` pada setiap elemen interaktif.
