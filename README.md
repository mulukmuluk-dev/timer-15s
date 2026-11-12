# Timer Kraepelin 15 Detik (Hitam Putih)

Aplikasi web timer khusus untuk latihan tes koran / tes Kraepelin dan Pauli dengan interval **15 detik per lap/kolom**. Didesain dengan tema monokrom minimalis (hitam & putih) dengan kontras tinggi agar bebas distraksi saat berlatih dengan lembar kerja kertas.

---

## 🔊 Suara "Tek" (Wood Hard Hit - Ekstra Keras)

Sesuai permintaan Anda, suara perpindahan kolom menggunakan suara **"Tek"** dari file `wood hard hit`:
- **Audio Trimming Presisi**: Dipotong tepat pada hentakan suara (*onset* 4.06 detik) sehingga tidak ada *delay* atau jeda hening 4 detik dari video aslinya.
- **Normalisasi & Pengeras Suara (*Volume Booster*)**: Telah dinaikkan amplitudonya dan diperkuat dengan *dynamic compressor* Web Audio API hingga **250% - 350%** sehingga terdengar sangat keras (*punchy* dan mantap) tanpa pecah.
- **Slider Kontrol Volume**: Tersedia slider volume langsung di menu pengaturan untuk menyesuaikan tingkat kekerasan (Sedang, Normal, Keras, Sangat Keras, hingga Maksimal).
- **Embedded & Offline**: Suara disematkan langsung dalam bentuk data base64 serta file [`wood_hit.mp3`](file:///d:/timer%2015s/wood_hit.mp3) / [`wood_hit.wav`](file:///d:/timer%2015s/wood_hit.wav), sehingga bekerja instan tanpa jeda muat dan 100% offline.

---

## ✨ Fitur Utama

1. **Pengaturan Jumlah Kolom (Lap) Fleksibel**:
   - Pilihan preset cepat: **10 Lap**, **20 Lap**, **40 Lap (Standar Kraepelin)**, **50 Lap**.
   - Input angka custom (1 hingga 200 kolom).
   - Estimasi total waktu pengerjaan otomatis (misal: 40 kolom = 10 menit).

2. **Timer Presisi 15 Detik per Kolom**:
   - Hitungan mundur digital besar dengan indikator cincin melingkar (*circular progress*) dan bilah linier.
   - Durasi default 15 detik per kolom.

3. **Indikator "PINDAH!" (Audio & Visual)**:
   - Suara **Tek (Wood Hard Hit - Ekstra Keras)** sebagai default utama.
   - Pilihan variasi lain: *Tek + Suara "PINDAH!"*, *Beep Keras*, *Double Beep*, *Lonceng*, atau *Hening*.
   - **Visual High-Contrast Flash**: Layar berkedip kontras tinggi saat pergantian kolom agar terlihat jelas oleh sudut pandang mata saat fokus menulis di kertas.

4. **Desain Monokrom Hitam & Putih**:
   - Mode Gelap (Hitam Pekat & Teks Putih) dan Mode Terang (Putih Bersih & Teks Hitam).
   - Tipografi digital berukuran besar yang jelas terbaca dari jarak jauh.

5. **Fitur Pendukung Latihan**:
   - **Hitung Mundur Persiapan (3 Detik)**: Jeda 3.. 2.. 1.. MULAI! sebelum kolom pertama dimulai.
   - **Wake Lock API**: Mencegah layar laptop/HP mati otomatis selama sesi tes.
   - **Pintasan Keyboard (*Shortcuts*)**:
     - `[Spasi]`: Jeda / Lanjutkan tes
     - `[Panah Kanan]`: Lompat ke kolom berikutnya
     - `[Panah Kiri]`: Kembali ke kolom sebelumnya
     - `[T]`: Ganti tema Gelap / Terang
     - `[F]`: Layar penuh (*Fullscreen*)
     - `[Esc]`: Hentikan tes

---

## 🚀 Cara Menjalankan

- **Cara 1**: Klik ganda file [`start.bat`](file:///d:/timer%2015s/start.bat) untuk langsung membuka aplikasi di peramban Anda.
- **Cara 2**: Klik ganda langsung file [`index.html`](file:///d:/timer%2015s/index.html) di peramban apa pun (Chrome, Edge, Firefox).
