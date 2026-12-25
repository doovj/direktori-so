import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { SLUG_KATEGORI } from "./data/kategori";

const tautan = () =>
  z.url({ protocol: /^https?$/, error: "Harus berupa URL lengkap yang diawali http:// atau https://" });

const projects = defineCollection({
  // Berkas berawalan "_" diabaikan.
  loader: glob({ pattern: "**/[^_]*.mdx", base: "./src/content/projects" }),
  // strictObject: field yang salah ketik (mis. "repos") ikut menggagalkan build.
  schema: ({ image }) =>
    z.strictObject({
      title: z.string().trim().min(1),
      kategori: z.enum(SLUG_KATEGORI),
      ringkasan: z.string().trim().min(1).max(160),
      tahun: z.number().int().min(2000).max(2100),
      semester: z.enum(["ganjil", "genap"]),
      kelas: z.string().optional(),
      anggota: z
        .array(z.string().trim().min(1).regex(/^\D+$/, { error: "Tulis nama saja, tanpa NIM atau angka" }))
        .min(1),
      repo: tautan(),
      demo: tautan().optional(),
      video: tautan().optional(),
      thumbnail: image().optional(),
      stack: z.array(z.string()).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
