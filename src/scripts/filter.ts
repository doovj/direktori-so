/** Menyamakan huruf besar/kecil, aksen, dan apostrof miring agar pencarian tidak rewel. */
const normalkan = (teks: string): string =>
  teks
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .toLowerCase();

/** Menyaring kartu project menurut kata kunci, tahun, dan semester; pilihan disimpan di query URL. */
export function pasangFilter(signal: AbortSignal): void {
  const filter = document.querySelector<HTMLElement>("[data-filter]");
  if (!filter) return;

  const pilihan = Array.from(filter.querySelectorAll<HTMLSelectElement>("select"));
  const cari = filter.querySelector<HTMLInputElement>("[data-cari]");
  const kartu = Array.from(document.querySelectorAll<HTMLElement>("[data-kartu]"), (elemen) => ({
    elemen,
    teks: normalkan(elemen.dataset.teksCari ?? ""),
  }));
  const status = document.querySelector<HTMLElement>("[data-status-filter]");
  const kosong = document.querySelector<HTMLElement>("[data-filter-kosong]");

  const terapkan = (): void => {
    // Semua kata harus ada, urutannya bebas; "kelas c" dibaca sebagai satu kesatuan.
    const kata = normalkan(cari?.value ?? "").match(/kelas \S+|\S+/g) ?? [];
    let tampil = 0;
    for (const { elemen, teks } of kartu) {
      const cocok =
        kata.every((k) => teks.includes(k)) &&
        pilihan.every((p) => p.value === "" || elemen.dataset[p.name] === p.value);
      elemen.hidden = !cocok;
      if (cocok) tampil += 1;
    }
    if (kosong) kosong.hidden = tampil > 0;
    if (status) {
      status.textContent =
        tampil === kartu.length ? `${kartu.length} project` : `${tampil} dari ${kartu.length} project`;
    }
  };

  const simpan = (nama: string, nilai: string): void => {
    const alamat = new URL(location.href);
    if (nilai) alamat.searchParams.set(nama, nilai);
    else alamat.searchParams.delete(nama);
    // history.state milik ClientRouter harus dipertahankan agar tombol Back tetap bekerja.
    history.replaceState(history.state, "", alamat);
  };

  const query = new URLSearchParams(location.search);
  if (cari) {
    cari.value = query.get(cari.name) ?? "";
    cari.addEventListener("input", terapkan, { signal });
    // "change" baru terpicu saat Enter atau kolom ditinggalkan, jadi URL tidak ditulis di setiap ketikan.
    cari.addEventListener("change", () => simpan(cari.name, cari.value.trim()), { signal });
    cari.addEventListener(
      "keydown",
      (e) => {
        // Esc pertama mengosongkan kolom; Esc berikutnya menutup jendela.
        if (e.key !== "Escape" || cari.value === "") return;
        e.preventDefault();
        cari.value = "";
        terapkan();
        simpan(cari.name, "");
      },
      { signal },
    );
  }
  for (const p of pilihan) {
    const nilai = query.get(p.name);
    if (nilai !== null && Array.from(p.options).some((o) => o.value === nilai)) p.value = nilai;
    p.addEventListener(
      "change",
      () => {
        terapkan();
        simpan(p.name, p.value);
      },
      { signal },
    );
  }
  filter.hidden = false;
  terapkan();
}
