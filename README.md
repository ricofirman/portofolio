# Rico Firmansyah — Portofolio

Halaman statis berbahasa Indonesia untuk proyek, pengalaman, CV, dan kontak. Materi bersumber dari [CV publik](./resume.html) dan [README Edge Detection](https://github.com/ricofirman/edge-detection/blob/main/README.md). Lanskap dan ilustrasi 3D lensa serta pencengkeram dibuat khusus untuk halaman ini. Foto asli tersimpan di `assets/rico-profile-2026.png`. Versi WebP digunakan untuk navigasi dan bagian pengalaman.

## Menjalankan situs

Gunakan Node.js 18+ dan jalankan `npm run dev` atau `start.cmd` di Windows. Buka http://127.0.0.1:8768/. Variabel lingkungan PORT dapat mengubah port server.

Untuk memeriksa hasil build, matikan server pengembangan, jalankan `npm run build`, lalu `npm run preview`. Build menyalin berkas ke dist/. Situs dan build tidak memerlukan instalasi paket. Halaman utama hanya memakai JavaScript untuk tombol salin email. Modul eksperimen versi sebelumnya tidak dimuat.

## Pemeriksaan browser

Dengan server aktif, jalankan di terminal lain menggunakan Node.js 22+.

```sh
npm install --no-save --no-package-lock @playwright/test
npx playwright install chromium
node test-showcase.mjs
node verify-upgrade.mjs
```

BASE_URL dapat mengarahkan tes ke alamat lokal lain. CHROME_BIN dapat menunjuk ke Chromium yang sudah terpasang. Tes memeriksa navigasi keyboard, tautan, salin email, ukuran layar, preferensi pengurangan gerakan, dan kesalahan konsol. Tangkapan layar ada di test-results/.
