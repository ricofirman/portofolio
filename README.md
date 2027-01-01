# Rico Firmansyah

**Rekayasa perangkat lunak · Robotika · Computer vision · IoT**

Surabaya, Indonesia

Saya mahasiswa S1 Teknik Informatika di Universitas Negeri Surabaya (UNESA) sejak 2024. Saya mengembangkan perangkat lunak yang menghubungkan sensor, kamera, dan perangkat fisik. Di DewoRobotic UNESA, saya mengerjakan kontrol gerak kaki robot dan deteksi objek dari kamera. Di luar robotika, saya membangun aplikasi web untuk mengelola data perangkat IoT.

[Portofolio](https://ricofirman.github.io/portofolio/) · [CV dan versi cetak](https://ricofirman.github.io/portofolio/resume.html) · [GitHub](https://github.com/ricofirman) · [LinkedIn](https://id.linkedin.com/in/rico-firmansyah-4a6288326)

## Pengalaman di DewoRobotic UNESA

- **Kepala Departemen (2026–kini)** — Saya membawahi empat divisi Kontes Robot Indonesia yang berfokus pada seni tari (KRSTI), pencarian dan penyelamatan (KRSRI), serta sepak bola robot (KRSBI Humanoid dan KRSBI Beroda).
- **Ketua Tim KRSRI (2025–2026)** — Saya memimpin tim robot pencarian dan penyelamatan serta mengoordinasikan pekerjaan tim perangkat lunak, perangkat keras, dan mekanik.

## Proyek pilihan

| Proyek | Kontribusi saya |
| --- | --- |
| [Edge Detection](https://github.com/ricofirman/edge-detection) | Saya menggunakan DroidCam sebagai kamera IP, mendeteksi objek dengan YOLO dan OpenVINO, lalu menerapkan operator Sobel hanya pada area objek. |
| [Robot KRSRI](https://ricofirman.github.io/portofolio/#work) | Saya mengerjakan kinematika invers untuk menerjemahkan posisi target kaki menjadi sudut sendi, menerapkan YOLO pada video kamera robot, dan merancang rakitan robot di Autodesk Inventor. |
| SmartDoor | Saya membuat dasbor pengelolaan kartu RFID dan riwayat akses. Layanan Node.js terhubung ke ESP32 melalui MQTT dan menyimpan catatan di SQLite. |
| [Chatbot AI](https://github.com/ricofirman/chatbot-ai) | Saya mengeksplorasi integrasi API OpenAI dengan antarmuka percakapan berbasis Python dan templat Streamlit. |
| [Encode](https://github.com/ricofirman/encode) | Saya mengembangkan aplikasi web menggunakan Laravel dan templat Blade. |

## Keahlian teknis

- **Pemrograman** — Python, C++, C, JavaScript, PHP
- **Robotika dan visi komputer** — ROS 2, Gazebo Sim, YOLO, OpenVINO, kinematika invers
- **Web dan IoT** — Node.js, Laravel, SQLite, MQTT, ESP32, RFID

## Sertifikasi dan pelatihan pilihan

- **Google for Education** — Siswa Tersertifikasi Gemini – Universitas (Oktober 2026)
- **Amazon Web Services** — Well-Architected Proficient dan lencana pelatihan AWS SimuLearn – AI Practitioner (September 2026)
- **Amazon Web Services** — Lencana pelatihan AWS Cloud Quest: Cloud Practitioner dan AWS Knowledge: Cloud Essentials (Juli 2026)

<details>
<summary>Menjalankan dan menguji situs</summary>

Gunakan Node.js 18+ untuk menjalankan situs statis tanpa instalasi paket. Jalankan `npm run dev` atau `start.cmd` di Windows, lalu buka [situs lokal](http://127.0.0.1:8768/). Gunakan variabel lingkungan `PORT` untuk mengganti port.

Untuk memeriksa hasil build di `dist/`, hentikan server pengembangan, lalu jalankan `npm run build` dan `npm run preview`.

Dengan server aktif, jalankan pengujian Chromium di terminal lain menggunakan Node.js 22+.

```sh
npm install --no-save --no-package-lock @playwright/test
npx playwright install chromium
node test-navigation.mjs
node test-showcase.mjs
node test-resume.mjs
node verify-upgrade.mjs
```

Atur `BASE_URL` jika alamat lokal berbeda atau `CHROME_BIN` untuk memakai Chromium yang sudah terpasang. Tangkapan layar dan PDF hasil pengujian tersimpan di `test-results/`.

</details>
