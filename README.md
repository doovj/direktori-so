# Galeri Final Project Sistem Operasi

Website statis berisi final project mata kuliah Sistem Operasi, Program Studi Informatika, Universitas Siliwangi. Halaman utamanya berbentuk desktop: setiap kategori adalah folder, dan setiap halaman terbuka sebagai jendela.

Dibuat dengan Astro, MDX, dan TypeScript.

## Instalasi

Butuh Node.js 22.23.4 atau lebih baru.

```bash
git clone https://github.com/doovj/direktori-so.git
cd direktori-so
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:4321`.

## Struktur folder

```
.github/workflows/         workflow deploy ke GitHub Pages
docs/TEMPLATE.mdx          template project baru
public/                    favicon dan gambar pratinjau tautan
src/
├── assets/wallpaper/      gambar wallpaper
├── components/            folder, jendela, taskbar, kartu
│   └── wallpaper/         pilihan wallpaper
├── content/projects/      satu berkas MDX per project
│   └── _gambar/           thumbnail project
├── content.config.ts      skema frontmatter
├── data/                  data kategori, wallpaper, dan identitas situs
├── layouts/               kerangka desktop dan layout artikel
├── pages/                 halaman situs
├── scripts/               skrip klien
├── styles/                CSS global dan wallpaper
└── utils/                 fungsi bantu
```
