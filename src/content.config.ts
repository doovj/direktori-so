import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { SLUG_KATEGORI } from "./data/kategori";

const tautan = () =>
  z.url({ protocol: /^https?$/, error: "Harus berupa URL lengkap yang diawali http:// atau https://" });

/** Tautan yang wajib ditulis; isi "-" bila kelompok tidak menyediakannya. */
const tautanAtauStrip = () => z.union([z.literal("-"), tautan()]);

const projects = defineCollection({
  // Berkas berawalan "_" diabaikan.
  loader: glob({ pattern: "**/[^_]*.mdx", base: "./src/content/projects" }),
  // strictObject: field yang salah ketik (mis. "repos") ikut menggagalkan build.
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().trim().min(1),
      // Project multi-topik muncul di setiap kategorinya; yang pertama adalah kategori utama.
      kategori: z
        .array(z.enum(SLUG_KATEGORI))
        .min(1)
        .refine((k) => new Set(k).size === k.length, { error: "Kategori tidak boleh ditulis dua kali" }),
      ringkasan: z.string().trim().min(1).max(160),
      tahun: z.number().int().min(2000).max(2100),
      semester: z.enum(["ganjil", "genap"]),
      kelas: z.string().optional(),
      anggota: z
        .array(
          z.strictObject({
            nama: z.string().trim().min(1),
            npm: z.string({ error: "Tulis NPM di dalam tanda kutip" }).regex(/^\d+$/, { error: "NPM hanya berisi angka" }),
          }),
        )
        .min(1),
      repo: tautanAtauStrip(),
      video: tautanAtauStrip(),
      produk: tautanAtauStrip(),
      thumbnail: image().optional(),
      stack: z.array(z.string()).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
