# Ruang Bicara

Dashboard komunikasi aksesibel untuk transkripsi suara dan text-to-speech.
STT merekam audio melalui `MediaRecorder`, membaginya pada jeda bicara, lalu
mengirim setiap potongan ke Groq Whisper melalui Route Handler internal.
Setiap potongan direkam dengan instance `MediaRecorder` baru dan segmen panjang
dipotong pada jeda 1,8 detik atau maksimal 12 detik.
Transkrip sebelumnya diteruskan sebagai konteks pendek, sedangkan segmen dengan
confidence rendah dan frasa halusinasi umum dibuang di server.
TTS menghasilkan audio MP3 neural melalui `msedge-tts` di Route Handler.
Google Translate TTS hanya digunakan jika koneksi neural gagal, sedangkan
`speechSynthesis` browser menjadi fallback saat endpoint tidak tersedia.

## Menjalankan aplikasi

1. Buat API key Groq dan atur `GROQ_API_KEY` di environment server. Jangan
   gunakan prefix `NEXT_PUBLIC_` atau mengirim key ke browser.
2. Jalankan server development:

   ```bash
   npm run dev
   ```

3. Buka [http://localhost:3000](http://localhost:3000).

Izin mikrofon memerlukan konteks aman. `localhost` didukung untuk development;
deployment harus menggunakan HTTPS.

## Pemeriksaan

```bash
npx tsc --noEmit
npm run lint
npm run build
```
