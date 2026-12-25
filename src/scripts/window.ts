import { queryFolder } from "./filter";

let kunjunganPertama = true;
let folderTerakhir: string | undefined;

/** Project multi-topik ada di beberapa folder: arahkan tombol tutup dan jejak ke folder asal pengunjung. */
function kembaliKeAsal(jendela: HTMLElement, asal: string | undefined): void {
  if (!asal || asal === jendela.dataset.folder) return;
  if (!jendela.dataset.semuaFolder?.split(" ").includes(asal)) return;

  const folder = document.querySelector<HTMLAnchorElement>(`[data-folder-tujuan="${asal}"]`);
  const tutup = jendela.querySelector<HTMLAnchorElement>("[data-tutup]");
  const jejak = jendela.querySelector<HTMLAnchorElement>("[data-jejak]");
  if (!folder || !tutup || !jejak) return;

  const nama = folder.textContent.trim();
  const label = `Tutup jendela, kembali ke ${nama}`;
  tutup.href = folder.href;
  tutup.setAttribute("aria-label", label);
  tutup.title = `${label} (Esc)`;
  jejak.href = folder.href;
  jejak.textContent = nama;
  jendela.dataset.folder = asal;
}

/** Menutup project membuka lagi foldernya di halaman dan pencarian terakhir. */
function pulihkanQuery(jendela: HTMLElement): void {
  const jejak = jendela.querySelector<HTMLAnchorElement>("[data-jejak]");
  const tutup = jendela.querySelector<HTMLAnchorElement>("[data-tutup]");
  const query = queryFolder.get(jendela.dataset.folder ?? "");
  if (!jejak || !tutup || !query) return;
  jejak.search = query;
  tutup.search = query;
}

/** Esc menutup jendela, dan fokus keyboard mengikuti jendela yang dibuka atau ditutup. */
export function pasangJendela(signal: AbortSignal): void {
  const jendela = document.querySelector<HTMLElement>("[data-jendela]");

  if (!kunjunganPertama) {
    const sasaran = jendela
      ? jendela.querySelector<HTMLElement>("[data-isi-jendela]")
      : document.querySelector<HTMLElement>(`[data-folder-tujuan="${folderTerakhir ?? ""}"]`);
    sasaran?.focus({ preventScroll: true });
  }
  kunjunganPertama = false;
  if (jendela) {
    kembaliKeAsal(jendela, folderTerakhir);
    pulihkanQuery(jendela);
  }
  folderTerakhir = jendela?.dataset.folder;
  if (!jendela) return;

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.target instanceof HTMLSelectElement) return;
      jendela.querySelector<HTMLAnchorElement>("[data-tutup]")?.click();
    },
    { signal },
  );
}
