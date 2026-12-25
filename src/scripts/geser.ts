import { LAYAR_DESKTOP } from "~/utils/layar";

/** Lebar bilah judul yang selalu tersisa di layar, supaya jendela bisa ditarik kembali. */
const SISA_TERLIHAT = 240;
const INTERAKTIF = "a, button, input, select";

const layarLebar = window.matchMedia(LAYAR_DESKTOP);
const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");

// Disimpan di luar fungsi supaya posisi bertahan saat berpindah dari folder ke project.
const posisi = { x: 0, y: 0 };

interface Batas {
  kiri: number;
  kanan: number;
  atas: number;
  bawah: number;
}

const ambilJendela = (): HTMLElement | null => document.querySelector<HTMLElement>("[data-jendela]");
const batasBawahLayar = (): number =>
  document.querySelector(".taskbar")?.getBoundingClientRect().top ?? window.innerHeight;

/** Rentang pergeseran yang diizinkan, dihitung dari posisi asli jendela di tengah layar. */
function hitungBatas(jendela: HTMLElement, pegangan: HTMLElement): Batas {
  const semula = jendela.style.translate;
  jendela.style.translate = "none";
  const { left, right, top } = jendela.getBoundingClientRect();
  const { bottom } = pegangan.getBoundingClientRect();
  jendela.style.translate = semula;
  return {
    kiri: SISA_TERLIHAT - right,
    kanan: window.innerWidth - SISA_TERLIHAT - left,
    atas: -top,
    bawah: batasBawahLayar() - bottom,
  };
}

function pindahkan(jendela: HTMLElement, batas: Batas, x: number, y: number): void {
  posisi.x = Math.max(batas.kiri, Math.min(x, batas.kanan));
  posisi.y = Math.max(batas.atas, Math.min(y, batas.bawah));
  jendela.style.translate = `${posisi.x}px ${posisi.y}px`;
}

/** Memasang posisi terakhir; dipanggil sebelum halaman baru digambar agar jendela tidak melompat. */
export function pulihkanPosisi(): void {
  const jendela = ambilJendela();
  if (!jendela) {
    // Kembali ke desktop berarti jendela ditutup.
    Object.assign(posisi, { x: 0, y: 0 });
    return;
  }
  const pegangan = jendela.querySelector<HTMLElement>("[data-pegangan]");
  if (!pegangan || !layarLebar.matches || (posisi.x === 0 && posisi.y === 0)) {
    jendela.style.translate = "";
    return;
  }
  pindahkan(jendela, hitungBatas(jendela, pegangan), posisi.x, posisi.y);
}

/** Jendela bisa digeser lewat bilah judulnya; klik dua kali mengembalikannya ke tengah. */
export function pasangGeser(signal: AbortSignal): void {
  pulihkanPosisi();
  const jendela = ambilJendela();
  const pegangan = jendela?.querySelector<HTMLElement>("[data-pegangan]");
  if (!jendela || !pegangan) return;

  let tarikan: { pointer: number; dariX: number; dariY: number; batas: Batas } | undefined;
  jendela.dataset.tarik = "siap";

  const keTengah = (): void => {
    const asal = jendela.style.translate;
    Object.assign(posisi, { x: 0, y: 0 });
    jendela.style.translate = "";
    if (asal && !kurangiGerak.matches) {
      jendela.animate([{ translate: asal }, { translate: "0px 0px" }], { duration: 200, easing: "ease-out" });
    }
  };
  const selesai = (e: PointerEvent): void => {
    if (e.pointerId !== tarikan?.pointer) return;
    tarikan = undefined;
    jendela.dataset.tarik = "siap";
  };

  pegangan.addEventListener(
    "pointerdown",
    (e) => {
      if (tarikan || e.button !== 0 || !layarLebar.matches) return;
      if (e.target instanceof Element && e.target.closest(INTERAKTIF)) return;
      for (const animasi of jendela.getAnimations()) animasi.cancel();
      tarikan = {
        pointer: e.pointerId,
        dariX: e.clientX - posisi.x,
        dariY: e.clientY - posisi.y,
        batas: hitungBatas(jendela, pegangan),
      };
      pegangan.setPointerCapture(e.pointerId);
      jendela.dataset.tarik = "aktif";
    },
    { signal },
  );
  pegangan.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== tarikan?.pointer) return;
      // Tidak diteruskan ke parallax, supaya wallpaper diam selama jendela digeser.
      e.stopPropagation();
      pindahkan(jendela, tarikan.batas, e.clientX - tarikan.dariX, e.clientY - tarikan.dariY);
    },
    { signal },
  );
  pegangan.addEventListener("pointerup", selesai, { signal });
  pegangan.addEventListener("lostpointercapture", selesai, { signal });
  pegangan.addEventListener(
    "dblclick",
    (e) => {
      if (e.target instanceof Element && e.target.closest(INTERAKTIF)) return;
      keTengah();
    },
    { signal },
  );
  // Pengguna keyboard tidak boleh kehilangan fokus di bagian jendela yang keluar layar.
  jendela.addEventListener(
    "focusin",
    (e) => {
      if (tarikan || !(e.target instanceof Element) || !e.target.matches(INTERAKTIF)) return;
      if (!e.target.matches(":focus-visible")) return;
      const { left, right, top, bottom } = e.target.getBoundingClientRect();
      if (left < 0 || right > window.innerWidth || top < 0 || bottom > batasBawahLayar()) keTengah();
    },
    { signal },
  );
  window.addEventListener("resize", pulihkanPosisi, { signal });
}
