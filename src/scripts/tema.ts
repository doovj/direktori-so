export type Tema = "gelap" | "terang";

const KUNCI = "tema";

function temaAktif(): Tema {
  return document.documentElement.dataset.tema === "terang" ? "terang" : "gelap";
}

function terapkan(tema: Tema, dokumen: Document = document): void {
  if (tema === "terang") dokumen.documentElement.dataset.tema = tema;
  else delete dokumen.documentElement.dataset.tema;
  const warna = dokumen.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (warna) warna.content = warna.dataset[tema] ?? warna.content;
}

export function pasangTema(signal: AbortSignal): void {
  const tombol = document.querySelector<HTMLButtonElement>("[data-tombol-tema]");
  if (!tombol) return;

  const perbaruiLabel = (): void => {
    tombol.setAttribute("aria-label", `Ganti ke mode ${temaAktif() === "gelap" ? "terang" : "gelap"}`);
  };
  perbaruiLabel();
  tombol.addEventListener(
    "click",
    () => {
      const baru: Tema = temaAktif() === "gelap" ? "terang" : "gelap";
      terapkan(baru);
      perbaruiLabel();
      try {
        localStorage.setItem(KUNCI, baru);
      } catch {
        // Penyimpanan diblokir: tema tetap berlaku sampai halaman dimuat ulang.
      }
    },
    { signal },
  );
}

/** Atribut <html> ikut diganti saat navigasi, jadi tema disalin ke dokumen baru. */
export function pertahankanTema(dokumenBaru: Document): void {
  terapkan(temaAktif(), dokumenBaru);
}
