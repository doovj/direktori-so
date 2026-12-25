const dasar = import.meta.env.BASE_URL.replace(/\/+$/, "");

/** Alamat halaman internal, sudah termasuk base path dan garis miring penutup. */
export function url(path = ""): string {
  const bersih = path.replace(/^\/+|\/+$/g, "");
  return bersih ? `${dasar}/${bersih}/` : `${dasar}/`;
}

/** Alamat berkas di folder public/. */
export function aset(path: string): string {
  return `${dasar}/${path.replace(/^\/+/, "")}`;
}
