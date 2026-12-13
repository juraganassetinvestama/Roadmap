# BizPlanner — JURAGAN Group

Aplikasi offline (PWA) untuk memecah setiap **ide** menjadi **langkah** & **milestone**, lengkap dengan **Business Model Canvas** per ide.

Data awal diambil dari sheet **Roadmap** di `Roadmap.xlsx`: 39 ide (action item), masing-masing dengan langkah, milestone & 1 BMC.

## Isi
- **Roadmap**: 39 rencana dengan status, unit bisnis, langkah, dan checklist milestone bertanggal.
- **Perjalanan**: timeline per tahun 2027 → 2050: target vs realisasi omzet, laba, aset & karyawan, plus milestone tiap tahun.
- **BMC**: 1 ide = 1 Business Model Canvas, dalam bentuk tabel.
- Menu ⋯: simpan/buka cadangan (.json), salin ke Google Sheets, unduh CSV, cetak.

Data tersimpan di browser perangkat masing-masing (localStorage), tidak di repo ini.

## File
- `index.html`, `app.js`, `seed.js`, `sw.js`, `manifest.webmanifest`: versi PWA (bisa diinstal & offline).
- `BizPlanner-satu-file.html`: semua dalam satu file, untuk dibuka langsung atau ditempel di Google Sites (Sisipkan → Sematkan → Sematkan kode).

## Instal di Android
Hosting gratis dari repo private: Cloudflare Pages / Netlify (hubungkan repo ini, tanpa build command). Atau jadikan repo public lalu aktifkan GitHub Pages (Settings → Pages → `main` / root).
Buka alamatnya di Chrome Android → menu ⋯ → **Instal aplikasi**.
