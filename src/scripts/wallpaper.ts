import { WALLPAPER, WALLPAPER_BAWAAN, type IdWallpaper } from "~/data/wallpaper";

const KUNCI = "wallpaper";

function keId(nilai: string | undefined): IdWallpaper {
  return WALLPAPER.find(({ id }) => id === nilai)?.id ?? WALLPAPER_BAWAAN;
}

/** Pilihan di menu "Ganti Wallpaper" dan tombol di taskbar; disimpan untuk kunjungan berikutnya. */
export function pasangWallpaper(signal: AbortSignal): void {
  const akar = document.documentElement;
  const pilihan = Array.from(document.querySelectorAll<HTMLElement>("[data-pilih-wallpaper]"));

  const tombol = document.querySelector<HTMLButtonElement>("[data-tombol-wallpaper]");

  /** Tombol taskbar beralih ke pilihan berikutnya, lalu kembali ke yang pertama. */
  const berikutnya = (): (typeof WALLPAPER)[number] => {
    const kini = WALLPAPER.findIndex(({ id }) => id === keId(akar.dataset.wallpaper));
    return WALLPAPER[(kini + 1) % WALLPAPER.length] ?? WALLPAPER[0];
  };
  const tandai = (): void => {
    const aktif = keId(akar.dataset.wallpaper);
    tombol?.setAttribute("aria-label", `Ganti wallpaper ke ${berikutnya().nama}`);
    for (const p of pilihan) p.setAttribute("aria-checked", String(p.dataset.pilihWallpaper === aktif));
  };
  const terapkan = (id: IdWallpaper): void => {
    akar.dataset.wallpaper = id;
    tandai();
    try {
      localStorage.setItem(KUNCI, id);
    } catch {
      // Penyimpanan diblokir: pilihan tetap berlaku sampai halaman dimuat ulang.
    }
  };
  tandai();
  tombol?.addEventListener("click", () => terapkan(berikutnya().id), { signal });
  for (const p of pilihan) {
    p.addEventListener("click", () => terapkan(keId(p.dataset.pilihWallpaper)), { signal });
  }
}

/** Atribut <html> ikut diganti saat navigasi, jadi pilihan disalin ke dokumen baru. */
export function pertahankanWallpaper(dokumenBaru: Document): void {
  const { wallpaper } = document.documentElement.dataset;
  if (wallpaper) dokumenBaru.documentElement.dataset.wallpaper = wallpaper;
}
