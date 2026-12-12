# Audit kode dan standar penamaan

Tanggal 2026-12-12, branch `revamp`.

## Cara memeriksa

`npm run check` menjalankan tiga pemeriksaan sekaligus. Ketiganya harus lolos sebelum commit.

| Pemeriksaan | Alat |
|---|---|
| Tipe data | TypeScript, mode ketat: variabel dan parameter yang tidak dipakai dianggap error |
| Aturan kode | ESLint dengan aturan React Hooks |
| Format | Prettier |

Perintah lain:
- `npm run format`: merapikan format semua file di `src`.
- `npm run lint`: menjalankan ESLint saja.

## Standar penamaan di kode

| Jenis | Aturan | Contoh |
|---|---|---|
| Komponen React | PascalCase, satu komponen per file, file bernama sama | `EventCard.tsx`, `DeleteDialog.tsx` |
| Hook | `use` + kata benda | `usePublicEvents`, `usePublicEvent`, `useAdminEvents` |
| Fungsi | kata kerja + objek, camelCase | `fetchAllEvents`, `saveEvent`, `formatDateRange` |
| Konstanta tetap | UPPER_SNAKE_CASE | `STORAGE_BUCKET`, `EVENT_WITH_DETAILS`, `IMAGE_WIDTHS` |
| Kolom database | snake_case, sama persis dengan Supabase | `event_location`, `poster_url` |
| Teks yang tampil di layar | hanya di `src/content/site.ts` (situs) dan `src/content/admin.ts` (admin) | `site.home.priceFrom(...)` |
| Warna | token di `src/index.css`, tanpa kode hex di komponen | `text-primary`, `bg-tint` |

## Struktur folder

```
src/
  content/        teks situs dan admin (bahasa Indonesia)
  lib/            logika tanpa tampilan:
                  publicApi (situs membaca Supabase lewat fetch biasa),
                  supabase (library Supabase, hanya untuk admin),
                  queries (nama tabel/bucket dan URL baca publik), env,
                  events, images, uploadImage, adminData, eventProblems, errors
  hooks/          pengambil data dan state: usePublicEvents, usePublicEvent,
                  useAdminEvents, useSiteSettings, useAuth, usePageMeta
  components/
    public/       komponen situs
    admin/        komponen admin, termasuk ui.tsx dan styles.ts
    layout/       Navbar, Footer, AdminLayout, Logo, ScrollToTop
  pages/public, pages/admin
  types/          bentuk baris tabel Supabase
```

## Yang dirapikan

- **Nilai bersama jadi satu konstanta.** Nama bucket penyimpanan `'events'` sebelumnya ditulis ulang di 8 tempat. String query event lengkap juga ditulis di 4 tempat. Sekarang keduanya cukup ditulis sekali di `lib/supabase.ts`.
- **Penanganan error disatukan.** `errorMessage()` menggantikan 11 salinan kode yang sama, dan semua pesan error admin berbahasa Indonesia di `content/admin.ts → errors`.
- **File digabung atau dipecah sesuai isinya:**
  - `imageUtils.ts` digabung ke `images.ts`, karena sama-sama mengurus gambar.
  - `EventFormParts.tsx` dipecah menjadi `DeleteDialog`, `ImageField`, dan `DocumentationField`.
  - Animasi login dipisah ke `LoginArt.tsx`.
- **Nama diperjelas:**
  - `useEvent` → `usePublicEvent`. Hook ini sekarang hanya mengambil event yang sudah tayang.
  - `getSupabaseImageUrl` → `publicImageUrl`.
  - `ScrollToTop` dipindah ke folder `layout/`.
- **Logika yang sama tidak ditulis dua kali lagi.** Dashboard dan daftar event sama-sama memakai `useAdminEvents`. Upload logo memakai jalur yang sama dengan upload gambar event.
- **Teks terakhir yang masih tertulis langsung di komponen** sudah dipindah ke file konten, misalnya "mulai", "Kota", "Sekilas", "Utama", dan teks login.
- **Error ESLint diperbaiki:**
  - state yang diubah di dalam effect (menu dan pilihan kota) sekarang dihitung langsung tanpa effect;
  - variabel yang diubah di tengah proses render (penomoran foto) diganti;
  - fungsi bantu dipindah keluar dari file komponen.
- **Foto dokumentasi baru** tidak lagi menyimpan nama file di kolom `caption`. Kolom ini sekarang dikosongkan.
- **Lain-lain:**
  - `@types/react` dipindah ke devDependencies;
  - token warna yang tidak terpakai (`card`, `accent-light`) dihapus;
  - akhir baris file diseragamkan ke LF lewat `.gitattributes`;
  - semua file kini punya komentar pembuka yang menjelaskan isinya.

## Database Supabase

Nama tabel **sudah konsisten** (snake_case, jamak, berawalan `event_`), jadi **tidak perlu diganti**.

**Perlu dijalankan: `006_admin_allowlist_and_housekeeping.sql`**

| Isi | Kenapa |
|---|---|
| Tabel `admins` dan fungsi `is_admin()`. Semua aturan akses "akun login mana pun" diganti menjadi "admin yang terdaftar". | Saat ini **akun mana pun yang login bisa mengubah dan menghapus semua data**. |
| Trigger `updated_at` | Waktu perubahan diisi oleh database, bukan oleh jam di browser. |
| Hapus `idx_events_slug` | Index ganda: kolom slug yang unik sudah otomatis punya index sendiri. |
| Kosongkan `caption` yang berisi nama file | Data sampah dari cara upload yang lama. |

**Tidak disarankan sekarang.** Mengganti nama kolom berarti situs lama di `main` langsung rusak begitu SQL dijalankan, sebelum kode baru tayang.

| Kolom | Nama yang lebih tepat | Catatan |
|---|---|---|
| `events.event_location` | `venue` | Awalan `event_` berulang |
| `event_dates.event_date` | `date` | Berulang |
| `event_routes` | `event_pickup_points` | Isinya titik jemput, bukan rute |
| `event_documentation.display_order` | `sort_order` | `event_routes` sudah memakai `sort_order` |
| `events.thumbnail_url` | `card_image_url` | Di admin disebut "Gambar kartu" |
| `events.banner_url` | hapus | Tidak dipakai lagi sejak revamp. Kode sudah tidak mengisinya, jadi kolom ini aman dihapus setelah revamp tayang. |

Kalau penggantian nama ini tetap mau dilakukan, caranya satu paket: merge, jalankan SQL rename, lalu deploy di waktu yang sama.

## Catatan lain

- **`.env` memang masuk git.** Isinya hanya URL dan anon key, yang memang publik karena ikut terkirim ke browser. Kalau mau dikeluarkan dari git, isi dulu variabel `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di pengaturan build Cloudflare. Tanpa itu, build di Cloudflare akan gagal.

## Kecepatan (tahap 1)

- Halaman admin dimuat terpisah (`React.lazy` di `App.tsx`). Pengunjung tidak lagi mengunduh kode admin maupun library Supabase: kode awal turun dari 164 KB menjadi 93 KB (gzip).
- Situs publik membaca Supabase lewat `lib/publicApi.ts` dengan `fetch` biasa. Admin tetap memakai library Supabase.
- `vite.config.ts` menambahkan `<link rel="preload">` untuk daftar event dan pengaturan situs. Kedua data itu sudah diunduh sementara kode situs masih dimuat. URL-nya dibuat oleh fungsi yang sama di `lib/queries.ts`, jadi hasil preload terpakai, bukan diunduh dua kali.
- Halaman detail memakai daftar event yang sama, jadi berpindah dari Beranda ke detail tidak butuh permintaan baru.
