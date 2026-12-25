import { LAYAR_DESKTOP } from "~/utils/layar";

const JARAK_TEPI = 8;
/** Jeda sebelum submenu ditutup, supaya kursor sempat berpindah ke dalamnya. */
const JEDA_TUTUP_SUBMENU = 220;

/** Bagian yang tetap memakai menu klik kanan bawaan browser. */
const DIKECUALIKAN = "a, button, .taskbar, [data-jendela], [data-boot]";
const ITEM = "[role=menuitem], [role=menuitemradio]";

function jepit(nilai: number, maks: number): number {
  return Math.max(JARAK_TEPI, Math.min(nilai, maks - JARAK_TEPI));
}

/** Menu klik kanan di area kosong desktop, beserta submenu "Ganti Wallpaper". */
export function pasangMenu(signal: AbortSignal): void {
  const menu = document.querySelector<HTMLElement>("[data-menu-desktop]");
  const submenu = menu?.querySelector<HTMLElement>("[data-submenu]");
  const pemicu = menu?.querySelector<HTMLElement>("[data-pemicu-submenu]");
  if (!menu || !submenu || !pemicu) return;

  const layarLebar = window.matchMedia(LAYAR_DESKTOP);
  const semuaItem = Array.from(menu.querySelectorAll<HTMLElement>(ITEM));
  const itemSubmenu = semuaItem.filter((i) => submenu.contains(i));
  const itemUtama = semuaItem.filter((i) => !submenu.contains(i));
  let fokusSebelumnya: HTMLElement | null = null;
  let jeda = 0;

  const fokuskan = (elemen: HTMLElement | undefined): void => elemen?.focus({ preventScroll: true });

  const tutupSubmenu = (): void => {
    window.clearTimeout(jeda);
    submenu.hidden = true;
    pemicu.setAttribute("aria-expanded", "false");
  };
  const bukaSubmenu = (): void => {
    window.clearTimeout(jeda);
    if (!submenu.hidden) return;
    submenu.hidden = false;
    pemicu.setAttribute("aria-expanded", "true");
    const induk = menu.getBoundingClientRect();
    const { width, height } = submenu.getBoundingClientRect();
    // Di sebelah kanan bila muat, kalau tidak di sebelah kiri.
    const muatKanan = induk.right + width + JARAK_TEPI <= window.innerWidth;
    submenu.style.left = `${muatKanan ? induk.width - 4 : 4 - width}px`;
    submenu.style.top = `${jepit(pemicu.getBoundingClientRect().top - 6, window.innerHeight - height) - induk.top}px`;
  };

  const buka = (x: number, y: number): void => {
    if (menu.hidden) fokusSebelumnya = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    tutupSubmenu();
    menu.hidden = false;
    // Digeser bila perlu supaya menu tidak keluar dari layar.
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${jepit(x, window.innerWidth - width)}px`;
    menu.style.top = `${jepit(y, window.innerHeight - height)}px`;
    fokuskan(menu);
  };
  const tutup = (kembalikanFokus = false): void => {
    if (menu.hidden) return;
    tutupSubmenu();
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
  signal.addEventListener("abort", () => window.clearTimeout(jeda));

  const itemDari = (target: EventTarget | null): HTMLElement | undefined =>
    target instanceof Element ? (target.closest<HTMLElement>(ITEM) ?? undefined) : undefined;

  menu.addEventListener(
    "pointermove",
    (e) => {
      const tujuan = itemDari(e.target);
      if (tujuan !== document.activeElement) fokuskan(tujuan ?? menu);
      if (tujuan === pemicu) bukaSubmenu();
      else if (e.target instanceof Node && submenu.contains(e.target)) window.clearTimeout(jeda);
      else if (tujuan && !submenu.hidden) {
        window.clearTimeout(jeda);
        jeda = window.setTimeout(tutupSubmenu, JEDA_TUTUP_SUBMENU);
      }
    },
    { signal },
  );
  menu.addEventListener("pointerleave", () => !menu.hidden && fokuskan(menu), { signal });
  menu.addEventListener(
    "click",
    (e) => {
      const dipilih = itemDari(e.target);
      if (dipilih === pemicu) {
        bukaSubmenu();
        // detail 0 berarti diklik lewat keyboard (Enter atau Spasi).
        if (e.detail === 0) fokuskan(itemSubmenu.find((i) => i.ariaChecked === "true") ?? itemSubmenu[0]);
      } else if (dipilih) tutup(submenu.contains(dipilih));
    },
    { signal },
  );
  menu.addEventListener(
    "keydown",
    (e) => {
      const diSubmenu = submenu.contains(document.activeElement);
      const item = diSubmenu ? itemSubmenu : itemUtama;
      const kini = item.findIndex((i) => i === document.activeElement);
      const tujuan: Partial<Record<string, number>> = {
        ArrowDown: (kini + 1) % item.length,
        ArrowUp: (kini <= 0 ? item.length : kini) - 1,
        Home: 0,
        End: item.length - 1,
      };
      const indeks = tujuan[e.key];
      if (indeks !== undefined) {
        if (!diSubmenu) tutupSubmenu();
        fokuskan(item[indeks]);
      } else if (e.key === "ArrowRight" && document.activeElement === pemicu) {
        pemicu.click();
      } else if (diSubmenu && (e.key === "ArrowLeft" || e.key === "Escape")) {
        fokuskan(pemicu);
        tutupSubmenu();
      } else if (e.key === "Escape" || e.key === "Tab") tutup(true);
      else return;
      // Esc di sini hanya menutup menu, bukan jendela di belakangnya.
      e.preventDefault();
    },
    { signal },
  );
}
