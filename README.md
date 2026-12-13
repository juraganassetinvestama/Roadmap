# BizPlanner — JURAGAN Group

Aplikasi offline (PWA) untuk memecah setiap **ide** menjadi **langkah** & **milestone**, lengkap dengan **Business Model Canvas** per ide.

Data awal diambil dari `Roadmap.xlsx`: 41 ide (action item), 216 langkah, 138 milestone.

## Isi
- **Ide**: 41 ide dengan status, unit bisnis, tujuan, langkah, dan milestone.
- **Milestone**: semua milestone, urut waktu (terlambat, bulan ini, berikutnya, belum dijadwalkan).
- **Canvas**: Business Model Canvas untuk setiap ide.
- Menu ⋯: simpan/buka cadangan (.json), salin ke Google Sheets, unduh CSV, cetak.

Data tersimpan di browser perangkat masing-masing (localStorage), tidak di repo ini.

## File
- `index.html`, `app.js`, `seed.js`, `sw.js`, `manifest.webmanifest`: versi PWA (bisa diinstal & offline).
- `BizPlanner-satu-file.html`: semua dalam satu file, untuk dibuka langsung atau ditempel di Google Sites (Sisipkan → Sematkan → Sematkan kode).

## Instal di Android
Hosting gratis dari repo private: Cloudflare Pages / Netlify (hubungkan repo ini, tanpa build command). Atau jadikan repo public lalu aktifkan GitHub Pages (Settings → Pages → `main` / root).
Buka alamatnya di Chrome Android → menu ⋯ → **Instal aplikasi**.
