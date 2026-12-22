# Rico Firmansyah — Personal Portfolio

Portofolio responsif dengan desain editorial gelap/lime, motion Anime.js, dan studi bentuk 3D prosedural Three.js. Konten bersumber dari CV lokal dan GitHub `ricofirman`.

## Jalankan

Tidak perlu `npm install`. Memerlukan Node.js 18+ yang sudah tersedia.

```powershell
node server.mjs
```

Buka **http://127.0.0.1:8769**. Alternatif: `npm.cmd run dev`.

Jika port terpakai:

```powershell
$env:PORT = '8769'
node server.mjs
```

`index.html` juga dapat dibuka langsung untuk membaca konten; gunakan server lokal untuk modul 3D. Anime.js, Three.js, dan font dimuat lewat CDN. Tanpa koneksi, konten dan studi bentuk CSS tetap tersedia; model WebGL membutuhkan akses CDN.

## Build dan preview

```powershell
node build.mjs
node server.mjs --dist
```

Folder `dist/` dapat diunggah ke static hosting. Tidak ada backend, akun, analytics, atau pengiriman formulir.

## Mengganti model 3D

1. Letakkan model GLB mandiri di `assets/models/`, misalnya `robot.glb`.
2. Ubah `modelUrl` di `scene-config.js` menjadi `'./assets/models/robot.glb'`.
3. Jalankan ulang build jika menggunakan `dist/`.

Model otomatis dipusatkan dan disesuaikan ukurannya. Klip animasi bawaan model akan diputar. Model GLB tanpa kompresi Draco/KTX2 direkomendasikan; decoder eksternal belum dikonfigurasi. Jika model gagal dimuat, studi bentuk bawaan tetap digunakan. Material, kecepatan rotasi, dan batas pixel ratio dapat diubah di `scene.js` / `scene-config.js`.

## Konten

- `index.html`: profil, proyek, pengalaman, toolkit, kontak.
- `resume.html`: CV ringkas yang dapat dicetak / disimpan sebagai PDF lewat browser.
- `styles.css`: token warna, tipografi, layout, dan breakpoint.
- `main.js`: menu, clipboard, scroll reveal, kontrol motion, dan jam WIB real-time.
- `scene.js`: Three.js, lima bentuk prosedural (*Orbital knot*, *Satellite*, *Interlocking rings*, *Hexapod kinematics*, *Vision matrix*), partikel orbital `BufferGeometry`, loader GLB, pengelolaan render.
- `upgrade.js` & `upgrade.css`: *smooth scroll* Lenis, 3 bab cerita interaktif, showcase proyek dengan simulasi mini, akordeon pengalaman, inspektor tag keahlian, serta *Cybernetic & Algorithmic Art Sandbox*.
- `docs/sources.md`: sumber fakta dan batasan investigasi.
- `design-system/MASTER.md`: keputusan desain.

CV asli tidak disalin ke situs karena berisi alamat rumah dan nomor telepon. CV ringkas menggunakan informasi profesional dan email kontak. Visual kartu merupakan ilustrasi portofolio, bukan screenshot atau bukti fitur aplikasi. Chatbot AI berasal dari template Streamlit; tidak diklaim sebagai model AI buatan sendiri.

## Aksesibilitas dan performa

Navigasi keyboard, skip link, fokus terlihat, menu dengan Escape, tautan semantik, status clipboard, dan dukungan `prefers-reduced-motion`. Tombol jeda menghentikan animasi halaman dan 3D. Render berhenti saat objek di luar layar atau tab disembunyikan, dan pixel ratio dibatasi.

## Upgrade motion & Interactive Showcase

Lokasi aktif: `C:\1.ace.worktrees\mydashboard\portfolio`.
Preview sesi upgrade: http://127.0.0.1:8769. Jalankan dengan PORT=8769 jika server lama masih menggunakan 8768.

- **5 Studi Bentuk 3D + Partikel Orbital (`scene.js`)**: *Orbital knot*, *Satellite*, *Interlocking rings*, *Hexapod kinematics* (terinspirasi robot berkaki KRSRI DewoRobotic), dan *Vision matrix* (sensor optik & apertur), dilengkapi 960 partikel orbital berbasis `THREE.BufferGeometry` + `THREE.Points`, *chip* pemilih bentuk cepat, *drag-to-rotate*, serta telemetri koordinat kursor.
- **Scroll Storytelling 3 Bab (`upgrade.js`)**: Lenis untuk *smooth wheel scroll*, tiga bab sticky (*Observe, Connect, Create*) dengan kanvas partikel 3D (bola → heliks → torus) yang bereaksi terhadap tolakan kursor dan navigasi bab langsung.
- **Interactive Project Showcase (`#work`)**: Carousel proyek dengan simulasi mini di tiap kartu (*Sobel ROI / YOLO BBox / OpenVINO HUD* pada Edge Detection, *Prompt Switcher* pada Chatbot AI, dan *Laravel Architecture Switcher* pada Encode).
- **Cybernetic & Algorithmic Art Sandbox (`#lab`)**: Kanvas generatif interaktif dengan 3 mode algoritma (*Flow Field*, *Swarm Boids*, *Sobel Wave*), navigasi *seed* deterministik (Mulberry32 PRNG), slider parameter real-time, tombol *Impuls*, *Reset*, dan *Unduh PNG*, serta *Interactive Skill Tag Inspector*.
- **Interactive About & 3D Tilt (`#about`)**: Efek *3D perspective tilt* pada potret profil dan akordeon detail pengalaman.

Referensi: https://tympanus.net/codrops/hub/ dan https://animejs.com/documentation/events/onscroll/ . Implementasi grafis dibuat sendiri. Lenis MIT disimpan lokal di assets/vendor dengan lisensinya.

Verifikasi upgrade: Chrome desktop 1440x1000 dan mobile 375x812, tidak ada overflow horizontal mobile atau runtime error; menu dan reduced motion diuji. Screenshot di test-results/.
