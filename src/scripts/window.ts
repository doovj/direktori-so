let kunjunganPertama = true;
let folderTerakhir: string | undefined;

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
