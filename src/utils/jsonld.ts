import { SITUS } from "~/data/situs";
import { url } from "./url";

/** Data terstruktur schema.org untuk mesin pencari. */
export type JsonLd = Record<string, unknown>;

export interface Remah {
  nama: string;
  /** Alamat halaman tanpa domain, hasil url(). */
  alamat: string;
}

export const absolut = (alamat: string): string => new URL(alamat, import.meta.env.SITE).href;

export const situsLd = (): JsonLd => ({
  "@type": "WebSite",
  "@id": `${absolut(url())}#situs`,
  name: SITUS.nama,
  alternateName: SITUS.namaPendek,
  description: SITUS.deskripsi,
  url: absolut(url()),
  inLanguage: "id",
});

/** Jejak navigasi; beranda selalu ditambahkan sebagai remah pertama. */
export const remahLd = (remah: readonly Remah[]): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ nama: SITUS.nama, alamat: url() }, ...remah].map(({ nama, alamat }, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: nama,
    item: absolut(alamat),
  })),
});

/** Tanda "<" di-escape agar isi data tidak bisa menutup elemen script. */
export const tulisJsonLd = (data: readonly JsonLd[]): string =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c");
