interface DataWallpaper {
  id: string;
  nama: string;
}

/** Pilihan di menu "Ganti Wallpaper". Entri pertama menjadi bawaan. */
export const WALLPAPER = [
  { id: "kawah", nama: "Kawah Gunung" },
  { id: "bukit", nama: "Bukit Terasering" },
  { id: "kontur", nama: "Garis Kontur" },
] as const satisfies readonly DataWallpaper[];

export type IdWallpaper = (typeof WALLPAPER)[number]["id"];

export const WALLPAPER_BAWAAN: IdWallpaper = WALLPAPER[0].id;
