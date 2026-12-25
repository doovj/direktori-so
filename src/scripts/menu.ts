const JARAK_TEPI = 8;

/** Bagian yang tetap memakai menu klik kanan bawaan browser. */
const DIKECUALIKAN = "a, button, .taskbar, [data-jendela], [data-boot]";

/** Menu klik kanan di area kosong desktop. */
export function pasangMenu(signal: AbortSignal): void {
  const menu = document.querySelector<HTMLElement>("[data-menu-desktop]");
  if (!menu) return;

  const layarLebar = window.matchMedia("(min-width: 768px)");
  const item = Array.from(menu.querySelectorAll<HTMLElement>("[role=menuitem]"));
  let fokusSebelumnya: HTMLElement | null = null;

  const buka = (x: number, y: number): void => {
    if (menu.hidden) fokusSebelumnya = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    menu.hidden = false;
    // Digeser bila perlu supaya menu tidak keluar dari layar.
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(JARAK_TEPI, Math.min(x, window.innerWidth - width - JARAK_TEPI))}px`;
    menu.style.top = `${Math.max(JARAK_TEPI, Math.min(y, window.innerHeight - height - JARAK_TEPI))}px`;
    menu.focus({ preventScroll: true });
  };
  const tutup = (kembalikanFokus = false): void => {
    if (menu.hidden) return;
    menu.hidden = true;
    if (kembalikanFokus) fokusSebelumnya?.focus({ preventScroll: true });
  };

  document.addEventListener(
    "contextmenu",
    (e) => {
      if (!(e.target instanceof Element)) return;
      if (menu.contains(e.target)) {
        e.preventDefault();
        return;
      }
      if (!layarLebar.matches || e.target.closest(DIKECUALIKAN)) {
        tutup();
        return;
      }
      e.preventDefault();
      buka(e.clientX, e.clientY);
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target instanceof Node && !menu.contains(e.target)) tutup();
    },
    { signal },
  );
  window.addEventListener("blur", () => tutup(), { signal });
  window.addEventListener("resize", () => tutup(), { signal });

  menu.addEventListener(
    "pointermove",
    (e) => {
      const tujuan = e.target instanceof Element ? e.target.closest<HTMLElement>("[role=menuitem]") : null;
      (tujuan ?? menu).focus({ preventScroll: true });
    },
    { signal },
  );
  menu.addEventListener("pointerleave", () => !menu.hidden && menu.focus({ preventScroll: true }), { signal });
  menu.addEventListener(
    "click",
    (e) => {
      const dipilih = e.target instanceof Element ? e.target.closest("[role=menuitem]") : null;
      if (dipilih && dipilih.getAttribute("aria-disabled") !== "true") tutup();
    },
    { signal },
  );
  menu.addEventListener(
    "keydown",
    (e) => {
      const kini = item.findIndex((i) => i === document.activeElement);
      const tujuan: Partial<Record<string, number>> = {
        ArrowDown: (kini + 1) % item.length,
        ArrowUp: (kini <= 0 ? item.length : kini) - 1,
        Home: 0,
        End: item.length - 1,
      };
      const indeks = tujuan[e.key];
      if (indeks !== undefined) item[indeks]?.focus({ preventScroll: true });
      else if (e.key === "Escape" || e.key === "Tab") tutup(true);
      else return;
      // Esc di sini hanya menutup menu, bukan jendela di belakangnya.
      e.preventDefault();
    },
    { signal },
  );
}
