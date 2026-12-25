import { getCollection, type CollectionEntry } from "astro:content";
import type { SlugKategori } from "~/data/kategori";

export type Project = CollectionEntry<"projects">;

/** Semua project yang tidak draft: tahun terbaru dulu, lalu judul. */
export async function ambilProject(kategori?: SlugKategori): Promise<Project[]> {
  const semua = await getCollection(
    "projects",
    ({ data }) => !data.draft && (kategori === undefined || data.kategori.includes(kategori)),
  );
  return semua.sort(
    (a, b) => b.data.tahun - a.data.tahun || a.data.title.localeCompare(b.data.title, "id"),
  );
}

export function labelPeriode({ semester, tahun }: Project["data"]): string {
  return `${semester === "ganjil" ? "Ganjil" : "Genap"} ${tahun}`;
}
