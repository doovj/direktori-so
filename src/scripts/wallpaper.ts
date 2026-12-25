import { WALLPAPER, WALLPAPER_BAWAAN, type IdWallpaper } from "~/data/wallpaper";

const KUNCI = "wallpaper";

function keId(nilai: string | undefined): IdWallpaper {
  return WALLPAPER.find(({ id }) => id === nilai)?.id ?? WALLPAPER_BAWAAN;
}

/** Pilihan di menu "Ganti Wallpaper"; disimpan untuk kunjungan berikutnya. */
export function pasangWallpaper(signal: AbortSignal): void {
  const akar = document.documentElement;
  const pilihan = Array.from(document.querySelectorAll<HTMLElement>("[data-pilih-wallpaper]"));

  const tandai = (): void => {
    const aktif = keId(akar.dataset.wallpaper);
    for (const p of pilihan) p.setAttribute("aria-checked", String(p.dataset.pilihWallpaper === aktif));
  };
  tandai();
  for (const p of pilihan) {
    p.addEventListener(
      "click",
      () => {
        const id = keId(p.dataset.pilihWallpaper);
        akar.dataset.wallpaper = id;
        tandai();
        try {
          localStorage.setItem(KUNCI, id);
        } catch {
          // Penyimpanan diblokir: pilihan tetap berlaku sampai halaman dimuat ulang.
        }
      },
      { signal },
    );
  }
}

/** Atribut <html> ikut diganti saat navigasi, jadi pilihan disalin ke dokumen baru. */
export function pertahankanWallpaper(dokumenBaru: Document): void {
  const { wallpaper } = document.documentElement.dataset;
  if (wallpaper) dokumenBaru.documentElement.dataset.wallpaper = wallpaper;
}
