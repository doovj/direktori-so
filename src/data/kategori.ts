interface DataKategori {
  slug: string;
  nama: string;
  deskripsi: string;
  /** Warna folder; harus tetap terbaca di mode gelap maupun terang. */
  warna: string;
}

/**
 * Satu-satunya sumber data kategori. Skema Zod, halaman, dan ikon folder
 * semuanya diturunkan dari array ini.
 */
export const KATEGORI = [
  {
    slug: "manajemen-proses",
    nama: "Manajemen Proses",
    deskripsi: "Proses, thread, penjadwalan CPU, sinkronisasi, dan deadlock.",
    warna: "#f2a541",
  },
  {
    slug: "manajemen-memori",
    nama: "Manajemen Memori",
    deskripsi: "Alokasi memori, paging, segmentasi, dan memori virtual.",
    warna: "#3fb8a5",
  },
  {
    slug: "manajemen-berkas",
    nama: "Manajemen Berkas",
    deskripsi: "Sistem berkas, direktori, dan alokasi blok.",
    warna: "#5aa2ea",
  },
  {
    slug: "manajemen-io",
    nama: "Manajemen I/O",
    deskripsi: "Perangkat I/O, buffering, dan penjadwalan disk.",
    warna: "#ea7a6b",
  },
  {
    slug: "distro",
    nama: "Distro",
    deskripsi: "Kustomisasi dan pembuatan distribusi Linux.",
    warna: "#8fbf4d",
  },
] as const satisfies readonly DataKategori[];

export type Kategori = (typeof KATEGORI)[number];
export type SlugKategori = Kategori["slug"];

export const SLUG_KATEGORI: readonly SlugKategori[] = KATEGORI.map((k) => k.slug);

export function cariKategori(slug: SlugKategori): Kategori {
  const hasil = KATEGORI.find((k) => k.slug === slug);
  if (!hasil) throw new Error(`Kategori tidak dikenal: ${slug}`);
  return hasil;
}
