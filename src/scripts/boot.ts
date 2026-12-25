/** Lewati boot screen dengan klik atau tombol apa pun. Durasinya sendiri diatur CSS. */
export function pasangBoot(signal: AbortSignal): void {
  const akar = document.documentElement;
  const layar = document.querySelector<HTMLElement>("[data-boot]");
  if (!layar || !akar.classList.contains("boot")) return;

  const tutup = (): void => akar.classList.remove("boot");
  const opsi: AddEventListenerOptions = { signal, once: true };
  window.addEventListener("pointerdown", tutup, opsi);
  window.addEventListener("keydown", tutup, opsi);
  layar.addEventListener(
    "animationend",
    (e) => {
      if (e.target === layar) tutup();
    },
    { signal },
  );
}
