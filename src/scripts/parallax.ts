import { LAYAR_DESKTOP } from "~/utils/layar";

interface Layer {
  elemen: HTMLElement;
  geser: number;
}

const KEHALUSAN = 0.08;

// Disimpan di luar fungsi: wallpaper dipertahankan antarhalaman, jadi posisinya ikut berlanjut.
const posisi = { x: 0, y: 0 };
const tujuan = { x: 0, y: 0 };

export function pasangParallax(signal: AbortSignal): void {
  const layer: Layer[] = Array.from(document.querySelectorAll<HTMLElement>("[data-geser]"), (elemen) => ({
    elemen,
    geser: Number(elemen.dataset.geser),
  }));
  if (layer.length === 0) return;

  const boleh = window.matchMedia(
    `${LAYAR_DESKTOP} and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`,
  );
  let bingkai = 0;

  const gambar = (): void => {
    posisi.x += (tujuan.x - posisi.x) * KEHALUSAN;
    posisi.y += (tujuan.y - posisi.y) * KEHALUSAN;
    const selesai = Math.abs(tujuan.x - posisi.x) + Math.abs(tujuan.y - posisi.y) < 0.002;
    if (selesai) Object.assign(posisi, tujuan);
    for (const { elemen, geser } of layer) {
      const x = (-posisi.x * geser).toFixed(2);
      const y = (-posisi.y * geser * 0.6).toFixed(2);
      elemen.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    // Loop berhenti begitu layer sampai di tujuan.
    bingkai = selesai ? 0 : requestAnimationFrame(gambar);
  };
  const mulai = (): void => {
    if (bingkai === 0) bingkai = requestAnimationFrame(gambar);
  };
  const berhenti = (): void => {
    cancelAnimationFrame(bingkai);
    bingkai = 0;
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!boleh.matches) return;
      tujuan.x = (e.clientX / window.innerWidth) * 2 - 1;
      tujuan.y = (e.clientY / window.innerHeight) * 2 - 1;
      mulai();
    },
    { signal, passive: true },
  );
  boleh.addEventListener(
    "change",
    () => {
      if (boleh.matches) return;
      berhenti();
      Object.assign(posisi, { x: 0, y: 0 });
      Object.assign(tujuan, posisi);
      for (const { elemen } of layer) elemen.style.transform = "";
    },
    { signal },
  );
  signal.addEventListener("abort", berhenti);
  // Lanjutkan gerakan yang terpotong oleh navigasi.
  if (boleh.matches && (posisi.x !== tujuan.x || posisi.y !== tujuan.y)) mulai();
}
