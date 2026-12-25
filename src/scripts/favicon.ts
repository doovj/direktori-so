/** Setengah periode kedipan; disamakan dengan animasi kursor di IkonTerminal.astro. */
const JEDA = 550;

const keDataUri = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/**
 * Mengedipkan kursor di favicon. Browser menampilkan favicon SVG sebagai gambar diam,
 * jadi kedipannya dibuat dengan menukar dua gambar. Berhenti saat tab tidak dilihat.
 */
export async function pasangFavicon(signal: AbortSignal): Promise<void> {
  const tautan = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!tautan) return;
  // Atribut mentahnya, supaya ClientRouter mengenali elemen ini sebagai elemen yang sama.
  const asli = tautan.getAttribute("href") ?? "";

  let nyala: string;
  let padam: string;
  try {
    const respons = await fetch(asli, { signal });
    if (!respons.ok) return;
    nyala = await respons.text();
    const dokumen = new DOMParser().parseFromString(nyala, "image/svg+xml");
    const kursor = dokumen.querySelector(".kursor");
    if (!kursor) return;
    kursor.remove();
    padam = keDataUri(new XMLSerializer().serializeToString(dokumen));
    nyala = keDataUri(nyala);
  } catch {
    // Gagal dimuat atau halaman sudah diganti: favicon biasa tetap dipakai.
    return;
  }
  if (signal.aborted) return;

  const diam = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pengatur = 0;
  const atur = (): void => {
    window.clearInterval(pengatur);
    tautan.href = asli;
    if (signal.aborted || document.hidden || diam.matches) return;
    let terlihat = true;
    pengatur = window.setInterval(() => {
      terlihat = !terlihat;
      tautan.href = terlihat ? nyala : padam;
    }, JEDA);
  };
  atur();
  document.addEventListener("visibilitychange", atur, { signal });
  diam.addEventListener("change", atur, { signal });
  signal.addEventListener("abort", atur);
}
