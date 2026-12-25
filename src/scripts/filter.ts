const PER_HALAMAN = 6;

/** Query terakhir tiap folder, supaya menutup project kembali ke halaman dan pencarian semula. */
export const queryFolder = new Map<string, string>();

/** Menyamakan huruf besar/kecil, aksen, dan apostrof miring agar pencarian tidak rewel. */
const normalkan = (teks: string): string =>
  teks
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .toLowerCase();

/** Menyaring kartu project dan membaginya per halaman; pilihan disimpan di query URL. */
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

  const paginasi = document.querySelector<HTMLElement>("[data-paginasi]");
  const nomor = paginasi?.querySelector<HTMLElement>("[data-nomor-halaman]");
  const tombolHalaman = Array.from(paginasi?.querySelectorAll<HTMLButtonElement>("[data-langkah]") ?? []);
  const isi = document.querySelector<HTMLElement>("[data-isi-jendela]");
  const folder = document.querySelector<HTMLElement>("[data-jendela]")?.dataset.folder;
  const query = new URLSearchParams(location.search);
  let halaman = Number.parseInt(query.get("halaman") ?? "", 10) || 1;

  const terapkan = (): void => {
    // Semua kata harus ada, urutannya bebas; "kelas c" dibaca sebagai satu kesatuan.
    const kata = normalkan(cari?.value ?? "").match(/kelas \S+|\S+/g) ?? [];
    const cocok = kartu.filter(
      ({ elemen, teks }) =>
        kata.every((k) => teks.includes(k)) &&
        pilihan.every((p) => p.value === "" || elemen.dataset[p.name] === p.value),
    );
    const jumlahHalaman = Math.max(1, Math.ceil(cocok.length / PER_HALAMAN));
    halaman = Math.max(1, Math.min(halaman, jumlahHalaman));
    const tampil = new Set(cocok.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN));
    for (const k of kartu) k.elemen.hidden = !tampil.has(k);

    if (kosong) kosong.hidden = cocok.length > 0;
    if (paginasi) paginasi.hidden = jumlahHalaman === 1;
    if (nomor) nomor.textContent = `${halaman} / ${jumlahHalaman}`;
    for (const t of tombolHalaman) {
      const tujuan = halaman + Number(t.dataset.langkah);
      t.setAttribute("aria-disabled", String(tujuan < 1 || tujuan > jumlahHalaman));
    }
    if (status) {
      const jumlah =
        cocok.length === kartu.length ? `${kartu.length} project` : `${cocok.length} dari ${kartu.length} project`;
      status.textContent = jumlahHalaman > 1 ? `${jumlah}, halaman ${halaman} dari ${jumlahHalaman}` : jumlah;
    }
  };

  const simpan = (nama: string, nilai: string): void => {
    const alamat = new URL(location.href);
    if (nilai) alamat.searchParams.set(nama, nilai);
    else alamat.searchParams.delete(nama);
    // history.state milik ClientRouter harus dipertahankan agar tombol Back tetap bekerja.
    history.replaceState(history.state, "", alamat);
    if (folder) queryFolder.set(folder, alamat.search);
  };
  /** Hasil saringan yang berubah selalu dibaca dari halaman pertama. */
  const saring = (): void => {
    if (halaman !== 1) simpan("halaman", "");
    halaman = 1;
    terapkan();
  };

  if (folder) queryFolder.set(folder, location.search);
  for (const t of tombolHalaman) {
    t.addEventListener(
      "click",
      () => {
        if (t.ariaDisabled === "true") return;
        halaman += Number(t.dataset.langkah);
        terapkan();
        simpan("halaman", halaman === 1 ? "" : String(halaman));
        // Yang bergulir adalah isi jendela di desktop, dan halaman di ponsel.
        isi?.scrollTo(0, 0);
        window.scrollTo(0, 0);
      },
      { signal },
    );
  }
  if (cari) {
    cari.value = query.get(cari.name) ?? "";
    cari.addEventListener("input", saring, { signal });
    // "change" baru terpicu saat Enter atau kolom ditinggalkan, jadi URL tidak ditulis di setiap ketikan.
    cari.addEventListener("change", () => simpan(cari.name, cari.value.trim()), { signal });
    cari.addEventListener(
      "keydown",
      (e) => {
        // Esc pertama mengosongkan kolom; Esc berikutnya menutup jendela.
        if (e.key !== "Escape" || cari.value === "") return;
        e.preventDefault();
        cari.value = "";
        saring();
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
        saring();
        simpan(p.name, p.value);
      },
      { signal },
    );
  }
  filter.hidden = false;
  terapkan();
}
