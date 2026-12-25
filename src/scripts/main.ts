import { pasangBoot } from "./boot";
import { pasangFavicon } from "./favicon";
import { pasangFilter } from "./filter";
import { pasangGeser, pulihkanPosisi } from "./geser";
import { pasangJam } from "./jam";
import { pasangMenu } from "./menu";
import { pasangParallax } from "./parallax";
import { pasangTema, pertahankanTema } from "./tema";
import { pasangWallpaper, pertahankanWallpaper } from "./wallpaper";
import { pasangJendela } from "./window";

// Modul ini hanya dieksekusi sekali. Semua listener dipasang ulang di setiap
// astro:page-load dan dilepas lewat AbortSignal sebelum halaman diganti.
let kendali: AbortController | undefined;

document.addEventListener("astro:page-load", () => {
  kendali?.abort();
  kendali = new AbortController();
  const { signal } = kendali;
  pasangBoot(signal);
  pasangTema(signal);
  pasangJam(signal);
  pasangParallax(signal);
  pasangFilter(signal);
  pasangJendela(signal);
  pasangGeser(signal);
  pasangMenu(signal);
  pasangWallpaper(signal);
  void pasangFavicon(signal);
});

document.addEventListener("astro:before-swap", (e) => {
  kendali?.abort();
  pertahankanTema(e.newDocument);
  pertahankanWallpaper(e.newDocument);
});

document.addEventListener("astro:after-swap", pulihkanPosisi);
