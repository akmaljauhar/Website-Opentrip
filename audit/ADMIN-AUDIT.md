# Audit halaman admin Citravel

Diaudit 2026-12-12 di branch `revamp` (commit `7c9db9b`), dengan akun admin uji coba. Saya hanya membuka halaman, tanpa menyimpan atau menghapus apa pun.
Alat yang dipakai:
- membaca kode `src/pages/admin/*` dan `src/components/admin/*`;
- screenshot di HP (390 px) dan desktop (1280 px);
- pemeriksaan aksesibilitas axe-core (standar WCAG 2.1 AA).

Halaman yang dicek: Login, Dashboard, Open/Draft/Past Events, Create Event, Edit Event, dan Settings.

## Masalah, diurutkan dari dampak terbesar

### 1. Rute jemput diketik ulang untuk setiap event
Keenam event yang sedang dibuka masing-masing punya **22 rute** dengan kota dan titik jemput yang hampir sama. Admin mengetik ulang 22 baris itu (kota, titik jemput, harga, harga maksimum) setiap kali membuat event baru.
Di HP, form Edit Event setinggi **±8.800 px**, kira-kira 10 layar hanya untuk bagian rute.
Usulan:
- tombol **Duplikat event** (salin semua isi kecuali tanggal dan poster);
- tombol **Salin rute dari event lain**;
- di desktop, rute ditampilkan sebagai tabel ringkas, satu baris per titik jemput.

### 2. Mengganti judul event mengubah link event
Setiap kali disimpan, alamat event (slug) dibuat ulang dari judul. Contohnya, kalau "OPEN TRIP KONSER BTS JAKARTA" diganti menjadi "OPEN TRIP KONSER BTS GBK", link `/events/open-trip-konser-bts-jakarta` yang sudah dibagikan di WhatsApp atau Instagram berubah menjadi halaman "Event tidak ditemukan".
Usulan: alamat dibuat sekali saat event pertama kali dibuat, dan setelah itu hanya berubah kalau admin mengubahnya sendiri.

### 3. Gagal menyimpan tidak terlihat, dan rute bisa hilang
- **Error tidak ditampilkan.** Hasil `update` dan `insert` ke database tidak dicek. Kalau koneksi putus atau judul bentrok dengan event lain, admin tetap dibawa ke daftar event seolah berhasil.
- **Rute bisa hilang semua.** Tanggal dan rute disimpan dengan cara menghapus semuanya dulu, lalu memasukkan ulang. Kalau langkah memasukkan ulang gagal, ke-22 rute hilang tanpa pemberitahuan.

Usulan: setiap langkah dicek, pesan yang jelas ditampilkan kalau gagal, dan data lama baru dihapus setelah data baru berhasil masuk.

### 4. Foto dokumentasi tidak bisa dihapus dari HP
Tombol hapus (×) di foto dokumentasi baru muncul saat kursor diarahkan ke foto (*hover*). Di HP tidak ada hover, jadi tombolnya tidak pernah terlihat.
Selain itu, menghapus foto atau event hanya menghapus datanya. File gambarnya tetap tersimpan di Supabase dan terus memakan kuota.

### 5. Membuat event harus dua tahap, dan perilaku upload tidak konsisten
- **Dua tahap.** Poster baru bisa diupload setelah event disimpan sekali, dengan pesan "Save the event first, then upload media". Admin harus menyimpan, membuka lagi, baru bisa upload.
- **Poster dan foto dokumentasi berperilaku beda.** Poster langsung terupload saat dipilih, tapi baru tersimpan ke event setelah klik **Update Event**. Foto dokumentasi justru baru terupload saat klik Update. Kalau admin mengganti poster lalu klik Cancel, poster lama tetap dipakai, padahal sebelumnya poster baru sudah terlihat di form.

### 6. Status di admin tidak mengikuti tanggal
Situs publik sekarang memindahkan event ke "Trip sebelumnya" secara otomatis begitu tanggalnya lewat. Di admin, event itu tetap ada di daftar "Open Events" sampai statusnya diganti manual. Contohnya BTS: mulai 30 Desember, di situs sudah tampil sebagai trip sebelumnya, tapi di admin masih "Open".
Usulan: beri label "Sudah lewat" di daftar admin, atau pindahkan otomatis.

### 7. Input mudah salah dan tidak ada pengecekan
- **Event bisa tayang tanpa data penting.** Status "Open" bisa disimpan tanpa link Google Form, tanpa poster, atau tanpa tanggal, dan langsung tampil di situs.
- **Harga mudah salah ketik.** Harga diisi sebagai angka polos tanpa pemisah ribuan, jadi 18000 dan 180000 sulit dibedakan. Tidak ada pratinjau seperti "Rp180.000".
- **Contoh isian tidak sesuai bisnis.** Placeholder-nya "Citravel Mountain Adventure", "Mount Bromo, East Java", "Jakarta Station", dan harga 10000/15000.
- **Kota diketik bebas.** "TANGERANG" dan "Tangerang " (dengan spasi) akan dihitung sebagai dua kota berbeda di halaman publik. Usulan: pilihan kota dari daftar yang sudah pernah dipakai.

### 8. Tampilan dan bahasa
- **Bahasa campur.** Admin berbahasa Inggris ("Create Event", "Routes", "Meeting Point"), padahal situs publik berbahasa Indonesia.
- **Teks terlalu kecil.** Label isian berukuran 10 px dengan huruf kapital abu-abu, misalnya "MAX PRICE (OPTIONAL)", sulit dibaca di HP.
- **Daftar event sulit dibedakan.** Setiap event diawali kotak huruf "O" karena semua judul diawali "OPEN TRIP". Thumbnail lebih membantu.
- **Ada salah tulis dan klaim yang tidak benar.** "1 dates" seharusnya "1 tanggal". Subjudul dashboard "track performance" padahal tidak ada data performa.
- **"View all" di dashboard keliru.** Tautan ini hanya membuka daftar Open, bukan semua event.
- **Tombol "Create Event" terlalu besar di HP** dan mendorong judul halaman sampai patah dua baris.
- **Tidak ada pintasan ke situs.** Tidak ada tombol "Lihat di situs" untuk mengecek event setelah disimpan.
- **Perubahan bisa hilang.** Tidak ada peringatan kalau admin meninggalkan form sebelum menyimpan.

### 9. Aksesibilitas (hasil axe)
- **Edit Event:** 23 tombol tanpa nama, yaitu tombol × untuk menghapus tanggal, rute, dan foto. Label juga tidak terhubung ke isiannya, dan dropdown Status tidak berlabel.
- **Semua halaman:** kontras warna kurang (teks abu-abu muda dan tombol merah terang), dan tombol kembali (‹) di header tanpa nama.

### 10. Keamanan (mengulang dari audit utama)
- Semua akun yang login dianggap admin. Pastikan **Allow new users to sign up** di Supabase dimatikan.
- Akun admin uji coba punya hak penuh. Hapus akun ini setelah revamp selesai.

## Data penting yang belum ada (perlu kolom baru di database)

Semua ini perlu perubahan struktur tabel. Sesuai brief, SQL-nya saya tuliskan untuk dijalankan pemilik.

| Data | Kenapa penting | Contoh nyata |
|---|---|---|
| **Slot / status penuh** (per event atau per rute) | Pengunjung tahu masih bisa daftar atau tidak, dan admin tidak perlu menutup Google Form secara manual | Deskripsi EXO menulis "mumpung masih ada slot" |
| **Batas pendaftaran** | Tombol daftar otomatis tertutup setelah tanggal tertentu | Pendaftaran biasanya ditutup beberapa hari sebelum konser |
| **Jam berangkat per titik jemput** | Pertanyaan paling umum dari peserta | "Pasar Senen berangkat jam berapa?" |
| **Sudah termasuk** (daftar) | Tampil rapi sebagai poin, tidak hanya teks bebas | Sekarang ditulis di deskripsi dengan emoji ✅ |
| **Catatan penting / syarat** | Misalnya apakah tiket konser termasuk, DP, atau aturan pembatalan | Belum ada tempatnya |
| **Nama artis (pendek)** | Kartu jadwal menampilkan "BIGBANG", bukan judul panjang | Sekarang diambil otomatis dengan membuang "Open Trip Konser … Jakarta" |
| **Alamat (slug) tetap** | Link tidak rusak saat judul diganti | Lihat poin 2 |
