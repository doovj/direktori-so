# Galeri Tubes Sistem Operasi

Website statis berisi project tugas besar mata kuliah Sistem Operasi, Program Studi Informatika, Universitas Siliwangi. Halaman utamanya berbentuk desktop: setiap kategori adalah folder, dan setiap halaman terbuka sebagai jendela.

Dibuat dengan Astro, MDX, dan TypeScript.

## Menjalankan di komputer sendiri

Butuh Node.js 22.23.4 atau lebih baru.

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:4321`.

| Perintah          | Fungsi                                          |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Server pengembangan                             |
| `npm run check`   | Memeriksa tipe TypeScript dan frontmatter       |
| `npm run build`   | Menjalankan pemeriksaan, lalu membangun `dist/` |
| `npm run preview` | Melihat hasil build                             |

## Menambah project

1. Salin `docs/TEMPLATE.mdx` ke `src/content/projects/<slug>.mdx`. Nama berkas menjadi alamat halaman: `simulator-fifo.mdx` dibuka di `/project/simulator-fifo/`. Pakai huruf kecil dan tanda hubung.
2. Isi frontmatter dan deskripsinya.
3. Bila ada gambar, simpan di `src/content/projects/_gambar/` lalu tulis `thumbnail: ./_gambar/nama.png`. Rasio terbaik 16:9, lebar minimal 960 piksel.
4. Jalankan `npm run build` untuk memastikan isinya benar.

Project otomatis muncul di folder kategorinya.

| Field       | Wajib | Keterangan                                                                                |
| ----------- | ----- | ----------------------------------------------------------------------------------------- |
| `title`     | ya    | Judul project                                                                             |
| `kategori`  | ya    | `manajemen-proses`, `manajemen-memori`, `manajemen-berkas`, `manajemen-io`, atau `distro` |
| `ringkasan` | ya    | Maksimal 160 karakter; tampil di kartu dan pratinjau tautan                               |
| `tahun`     | ya    | Angka, misalnya `2026`                                                                    |
| `semester`  | ya    | `ganjil` atau `genap`                                                                     |
| `anggota`   | ya    | Daftar nama, minimal satu. Tanpa NIM; angka ditolak                                       |
| `repo`      | ya    | URL lengkap                                                                               |
| `kelas`     |       | Misalnya `A`                                                                              |
| `demo`      |       | URL demo web                                                                              |
| `video`     |       | URL video, cocok untuk project CLI atau distro                                            |
| `thumbnail` |       | Bila kosong, gambar cadangan sesuai kategori dipakai                                      |
| `stack`     |       | Daftar teknologi                                                                          |
| `draft`     |       | `true` untuk menyembunyikan project                                                       |

Build sengaja gagal bila ada field wajib yang kosong, nilai yang salah, atau nama field yang salah ketik. Pesan galatnya menyebutkan berkas dan field yang bermasalah.

Tiga project berawalan `contoh-` hanya untuk menguji tampilan. Hapus ketiganya, beserta `_gambar/contoh-round-robin.png`, setelah project asli tersedia.

### Mengubah kategori

Semua data kategori ada di `src/data/kategori.ts`. Bila menambah kategori, tambahkan juga gambarnya di `src/components/IkonKategori.astro`; `npm run check` akan mengingatkan bila terlewat.

## Mengganti wallpaper

Pengunjung bisa memilih wallpaper dengan klik kanan di desktop, lalu **Ganti Wallpaper**. Pilihan wallpaper dan mode terang/gelap tersimpan di browser masing-masing (`localStorage`).

| Pilihan          | Berkas                                  | Isi                                                                       |
| ---------------- | --------------------------------------- | ------------------------------------------------------------------------- |
| Kawah Gunung     | `src/components/wallpaper/Kawah.astro`  | Bawaan. Gambar malam (mode gelap) dan siang (mode terang) dengan animasi  |
| Bukit Terasering | `src/components/wallpaper/Bukit.astro`  | SVG empat layer yang bisa diganti dengan gambar sendiri                   |
| Garis Kontur     | `src/components/wallpaper/Kontur.astro` | SVG dengan cahaya yang menyusuri garis; warnanya mengikuti mode           |

Nama, urutan, dan wallpaper bawaan (entri pertama) diatur di `src/data/wallpaper.ts`.

Gambar kawah ada dua di `src/assets/wallpaper/`: `kawah.jpg` untuk mode gelap dan `kawah-terang.jpg` untuk mode terang. Keduanya berukuran 1344 × 756 piksel, jadi agak lembut di layar besar. Bila punya versi yang lebih besar dengan komposisi yang sama, timpa kedua berkas itu; letak animasinya tetap pas.

### Memakai gambar sendiri

Wallpaper Bukit Terasering (pilih dulu lewat menu, atau jadikan entri pertama di `src/data/wallpaper.ts`) terdiri dari empat layer yang bergerak dengan kecepatan berbeda. Untuk mengganti satu layer, taruh gambar di `src/assets/wallpaper/` dengan nama berikut. Tidak ada kode yang perlu diubah.

| Nama berkas   | Isi                                              | Latar transparan |
| ------------- | ------------------------------------------------ | ---------------- |
| `layer-1.png` | Langit atau latar penuh                          | tidak perlu      |
| `layer-2.png` | Bentuk jauh, misalnya gunung                     | ya               |
| `layer-3.png` | Bentuk dekat, misalnya bukit atau pohon          | ya               |
| `layer-4.png` | Elemen kecil paling depan, misalnya awan         | ya               |

- Format yang didukung: PNG, JPG, WebP, AVIF, dan SVG. Gambar selain SVG dioptimalkan otomatis.
- Ukuran yang disarankan: 2400 × 1350 piksel. Gambar memenuhi layar dan menempel ke sisi bawah, jadi sisi kiri, kanan, atau atas bisa terpotong.
- Layer yang tidak diganti tetap memakai gambar bawaan. Untuk memakai satu gambar utuh saja, isi `layer-1` dengan gambar itu dan layer 2 sampai 4 dengan PNG transparan.
- Untuk gambar khusus mode terang, tambahkan `-terang`, misalnya `layer-1-terang.png`. Tanpa berkas itu, gambar yang sama dipakai di kedua mode.

Warna gambar bawaan bisa diubah lewat variabel CSS di bagian atas `src/styles/global.css`. Besar pergeseran tiap layer diatur di konstanta `LAYER` dalam `src/components/wallpaper/Bukit.astro`.

Gambar pratinjau tautan (`public/og.jpg`, 1200 × 630 piksel) tidak ikut berubah dan perlu diganti sendiri.

## Deploy ke GitHub Pages

1. Push project ini ke repository GitHub dengan branch `main`.
2. Di GitHub, buka **Settings → Pages**, lalu pilih **GitHub Actions** pada **Source**.
3. Push berikutnya ke `main` akan menjalankan pemeriksaan, build, dan deploy. Workflow juga bisa dijalankan manual dari tab **Actions**.

Pull request hanya diperiksa dan di-build, tidak di-deploy.

### Mengatur alamat dan base path

Di GitHub Actions, alamat situs dan base path diambil otomatis dari pengaturan Pages, baik untuk `username.github.io/nama-repo` maupun domain sendiri. Untuk menentukannya sendiri, tambahkan variabel di **Settings → Secrets and variables → Actions → Variables**:

| Variabel    | Contoh                       |
| ----------- | ---------------------------- |
| `SITE_URL`  | `https://username.github.io` |
| `BASE_PATH` | `/direktori-so`              |

Untuk mencobanya di komputer sendiri, salin `.env.example` menjadi `.env`, atau jalankan:

```bash
BASE_PATH=/direktori-so npm run build
BASE_PATH=/direktori-so npm run preview
```

## Struktur folder

```
docs/TEMPLATE.mdx        template project baru
src/content/projects/    satu berkas MDX per project
src/content.config.ts    skema frontmatter
src/data/                data kategori dan identitas situs
src/assets/wallpaper/    gambar wallpaper pengganti
src/layouts/             kerangka desktop dan layout artikel
src/components/wallpaper/ pilihan wallpaper
src/components/          folder, jendela, taskbar, kartu
src/scripts/             skrip klien (parallax, jendela, filter, boot, tema, jam, wallpaper, menu klik kanan)
src/pages/               halaman situs
```
