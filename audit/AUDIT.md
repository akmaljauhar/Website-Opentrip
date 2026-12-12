# Audit Citravel — sebelum revamp

Diukur 2026-12-12 di https://opentrip.citravel.workers.dev/ (versi production, commit `38e93e8`).
Alat: Lighthouse 12 (emulasi HP + 4G lambat), screenshot Edge headless di 390×844 @2x dan 1280×800.
Laporan mentah ada di `audit/lighthouse/`, screenshot di `audit/screenshots/`.

## Skor awal (baseline)

| Halaman | Performance HP | Accessibility | Best practices | SEO | LCP HP | Berat halaman |
|---|---|---|---|---|---|---|
| Home | **55** | 68 | 100 | 83 | 21,0 dtk | 15,6 MB |
| /events | 64 | 75 | 96 | 83 | 27,8 dtk | 13,5 MB |
| Detail (EXO) | **43** | 78 | 100 | 83 | 35,1 dtk | 6,5 MB |
| /past-events | 67 | 75 | 100 | 83 | 20,0 dtk | 2,6 MB |
| Home (desktop) | 67 | 68 | 100 | 83 | 4,7 dtk | 15,8 MB |

Target Limefort: performance ≥ 95, accessibility 100, best practices 100.

Tidak ada scroll ke samping di 390 px (semua halaman lolos).

## Masalah, diurutkan dari dampak terbesar

### 1. Gambar sangat berat (penyebab utama situs lambat)
24 gambar event totalnya **48 MB**. Contoh: poster Maroon 5 berformat PNG berukuran **5,1 MB**, padahal di HP hanya tampil selebar ±360 px. Thumbnail di kartu event rata-rata 2–2,5 MB per gambar, padahal cukup ±60 KB dalam format WebP.
Di HP dengan 4G, gambar pertama di Home baru tampil setelah 21 detik.
Upload di admin saat ini menyimpan file asli tanpa dikecilkan (`src/lib/imageUtils.ts` hanya mengonversi HEIC).

### 2. Home menyembunyikan event yang paling dekat
"Upcoming Events" di Home menampilkan 3 event **yang terakhir dibuat**, bukan yang tanggalnya paling dekat (`useEvents` diurutkan berdasarkan `created_at`, lalu `slice(0, 3)`). Akibatnya BTS (26 Des 2026), BIGBANG (16 Jan), dan ENHYPEN (23 Jan) tidak tampil di Home, padahal ketiganya yang paling dekat. Yang tampil justru EXO, Maroon 5, dan IU (Mei 2027).
Selain itu, event yang tanggalnya sudah lewat tetap tampil sebagai "Upcoming" sampai admin mengganti statusnya secara manual. BTS akan mengalami ini mulai 30 Desember.

### 3. Tombol daftar di halaman detail terlalu jauh di bawah
Di HP, tombol "Register Now" baru muncul setelah daftar ±30 titik jemput (sekitar 7 layar ke bawah). Halaman detail juga bergeser saat dimuat (CLS 0,41; batas baik 0,1) karena gambar tidak punya ukuran tetap.

### 4. Hero slider di HP
Tombol panah kiri menutupi tanggal, sehingga "January 30" terbaca "nuary 30" (lihat `screenshots/home-hp-390.png`). Di desktop, judul event bertumpuk di atas teks banner sehingga sulit dibaca.

### 5. Aksesibilitas (skor 68 → target 100)
- Tombol panah slider, titik-titik slider, tombol menu, dan ikon Instagram/TikTok/WhatsApp tidak punya label untuk pembaca layar.
- Kontras kurang: merah `#f72b2f` dengan teks putih hanya 3,9:1 (minimal 4,5:1). Ini terjadi pada tombol "Register Now" dan teks tanggal merah di kartu.
- Titik slider hanya berukuran 8×8 px (minimal 24×24 px).
- Urutan heading di footer melompat (h4 tanpa h2/h3).

### 6. Pemuatan awal
- Tidak ada preconnect ke Supabase. CSS memblokir render sekitar 2 detik.
- Font sistem (tidak ada font self-hosted). Jadi tidak ada masalah performa, tapi belum ada tipografi merek.
- Aset statis tidak di-cache lama.

### 7. SEO dan berbagi tautan
- Tidak ada meta description. `robots.txt` tidak valid (yang terkirim adalah halaman HTML).
- Tidak ada gambar atau judul preview (Open Graph). Kalau link event dibagikan di WhatsApp atau Instagram, tidak muncul poster atau judulnya. Untuk open trip yang dipromosikan lewat WhatsApp, ini cukup berpengaruh.
- `lang="en"`, padahal sebagian konten berbahasa Indonesia.

### 8. Konten dan data (diperbaiki di admin, bukan di kode)
- Deskripsi event **EXO-KASE** menyebut "trip konser **Maroon 5**" (salah salin).
- Email kontak di footer tampil "-".
- Link "Privacy" dan "Terms" di footer tidak mengarah ke mana pun (`href="#"`).
- Bahasa campur: menu dan tombol berbahasa Inggris, isi berbahasa Indonesia.

### 9. Keamanan (di luar skor, tapi penting)
Aturan database memberi hak edit kepada **semua akun yang login**. Kalau "Allow new users to sign up" di Supabase masih menyala, siapa pun bisa membuat akun lalu mengubah atau menghapus event. Belum diuji di production.

## Yang sudah baik
- Tidak ada scroll ke samping di HP.
- Best practices 100 di hampir semua halaman.
- JavaScript ringan (TBT 10–50 ms). Masalahnya ada di gambar, bukan di kode.
- Alur pendaftaran lewat Google Form jelas dan konsisten.

## Skor sesudah revamp

Diukur 2026-12-12 di situs live (commit `d0ea82b`), Lighthouse 12 mobile. Laporan mentah di `audit/lighthouse/after/`.

| Halaman | Performance HP | Accessibility | Best practices | SEO | LCP HP | Berat halaman |
|---|---|---|---|---|---|---|
| Home | 83 | 100 | 100 | 100 | 4,0 dtk | 0,6 MB |
| /events | 89 | 100 | 100 | 100 | 3,3 dtk | 0,6 MB |
| Detail (BTS) | 89 | 100 | 100 | 100 | 3,6 dtk | 0,4 MB |
| /past-events | 77 | 100 | 100 | 100 | 3,2 dtk | 0,4 MB |

Performance belum mencapai target 95. Gambar utama baru diketahui browser setelah data event selesai diambil dari Supabase (sekitar 3 detik pada simulasi 4G lambat), dan kode admin masih ikut terunduh di halaman publik.
