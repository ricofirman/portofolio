# Sumber dan batasan

Diperiksa 5 November 2026. Data personal dicari hanya pada CV yang sesuai nama pengguna, konfigurasi Git untuk identitas publik, serta profil/repo GitHub yang cocok.

## Fakta profil

- `C:\Users\ricof\Downloads\CV Rico Firmansyah (1).pdf`: profil, email, pendidikan, DewoRobotic KRSRI, kepemimpinan sejak 2026, ROS2, Gazebo, YOLO, OpenVINO, Python, C++, Inventor. PDF dibaca lokal dengan dekompresi stream dan pemetaan ToUnicode. CV asli tidak dimasukkan ke aset publik.
- `C:\Users\ricof\Downloads\rico cv.docx`: sumber sekunder untuk Figma dan alat desain. Dibaca dari XML dokumen. Ini merupakan laporan berisi CV HTML; CV PDF terbaru diprioritaskan untuk pengalaman.
- https://github.com/ricofirman : profil publik menyebut Rico Firmansyah, Surabaya, Informatics, SAR team lead, robotics, YOLO, ResNet, agents, Laravel, drone. Identitas diperkuat kecocokan `git user.name=ricofirman` dan handle `_rico_z_`.
- https://id.linkedin.com/in/rico-firmansyah-4a6288326 : hasil penelusuran publik menampilkan Teknik Informatika UNESA dan Dewo Robotic; dipakai sebagai tautan sosial.

## Proyek

- https://github.com/ricofirman/edge-detection : README menyebut YOLO/OpenVINO, Sobel ROI, dan IP camera. Tidak menjalankan repo atau mengukur performa; tidak ada klaim FPS / akurasi.
- https://github.com/ricofirman/chatbot-ai : README dan metadata menunjukkan template Streamlit chatbot. Label situs menyebut eksplorasi dari template.
- https://github.com/ricofirman/encode : struktur app, routes, resources, composer.json, artisan, serta README Laravel. Situs hanya menyebut Laravel/Blade, tanpa mengasumsikan fungsi bisnis.

## Referensi visual / API

- https://animejs.com/ : halaman hidup diamati melalui browser dan web. Pengamatan DOM: latar rgb(37,36,35), font DIN/Mono, heading demonstrasi engine, transforms, scroll, staggering, SVG. Ini pengamatan browser biasa; bukan hasil REA dan bukan rekonstruksi kode sumber.
- https://animejs.com/documentation/getting-started/installation/ : pola CDN bundle ESM yang dipakai; versi 4.5.0 terlihat pada halaman referensi.
- https://animejs.com/documentation/animation/animation-methods/pause/ : kontrol animasi; API ditinjau lewat Context7.
- https://threejs.org/docs/ : renderer, material, model loader. Context7 `/mrdoob/three.js` digunakan untuk RoomEnvironment, PMREMGenerator, dan GLTFLoader.
- https://www.figma.com/resource-library/web-design-trends/ : referensi 2026 untuk tipografi besar, motion, 3D, dan dark mode. Arah editorial lime dan model prosedural merupakan pilihan desain untuk proyek ini, bukan kewajiban tren.

## Penggunaan skill

- `reverse-engineer-anything`: panduan dipakai untuk membatasi klaim observasi. Tool REA tidak tersedia dalam sesi. Diagnosis CLI `npx.cmd -y rea-agents@latest doctor --client codex --json` gagal karena akses jaringan EACCES. Tidak ada konfigurasi MCP diubah, tidak ada REA Evidence ID dihasilkan. Referensi Anime.js tetap ditinjau melalui pembacaan web dan DOM browser biasa.
- `ui-ux-pro-max`: pencarian `creative developer portfolio kinetic --design-system` menghasilkan Scroll-Triggered Storytelling, Brutalism, Archivo/Space Grotesk. Pencarian `performance responsive renderer --stack threejs` menghasilkan ukuran berbasis container, tone mapping / color space, dan antialias saat konstruksi. Warna lime dan dark surface adalah penyesuaian desain, menggantikan rekomendasi biru/putih bawaan.
- `context7-mcp`, `pdf`, `chrome-devtools`, `verification-before-completion`: dokumentasi API, pembacaan CV, browser, dan verifikasi.

## Batas investigasi

Tidak ada binary dibuka, aplikasi pihak ketiga dijalankan, kode Anime.js disalin, atau model pengguna diambil. Model 3D dan poster proyek merupakan karya prosedural sementara. Tidak ada verifikasi independen atas klaim pengalaman CV. Penelusuran bukan audit keamanan repo. Satu pembacaan DOM GitHub ditolak approval otomatis; konten publik dibaca lewat tool web yang diizinkan. Instalasi dependency lewat shell diblokir jaringan; proyek akhir memakai CDN dan tidak memerlukan instalasi build tools.
