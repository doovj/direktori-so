/** Menyaring kartu project menurut tahun dan semester; pilihan disimpan di query URL. */
export function pasangFilter(signal: AbortSignal): void {
  const filter = document.querySelector<HTMLElement>("[data-filter]");
  if (!filter) return;

  const pilihan = Array.from(filter.querySelectorAll<HTMLSelectElement>("select"));
  const kartu = Array.from(document.querySelectorAll<HTMLElement>("[data-kartu]"));
  const status = document.querySelector<HTMLElement>("[data-status-filter]");
  const kosong = document.querySelector<HTMLElement>("[data-filter-kosong]");

  const terapkan = (): void => {
    let tampil = 0;
    for (const k of kartu) {
      const cocok = pilihan.every((p) => p.value === "" || k.dataset[p.name] === p.value);
      k.hidden = !cocok;
      if (cocok) tampil += 1;
    }
    if (kosong) kosong.hidden = tampil > 0;
    if (status) {
      status.textContent =
        tampil === kartu.length ? `${kartu.length} project` : `${tampil} dari ${kartu.length} project`;
    }
  };

  const query = new URLSearchParams(location.search);
  for (const p of pilihan) {
    const nilai = query.get(p.name);
    if (nilai !== null && Array.from(p.options).some((o) => o.value === nilai)) p.value = nilai;
    p.addEventListener(
      "change",
      () => {
        terapkan();
        const alamat = new URL(location.href);
        if (p.value) alamat.searchParams.set(p.name, p.value);
        else alamat.searchParams.delete(p.name);
        // history.state milik ClientRouter harus dipertahankan agar tombol Back tetap bekerja.
        history.replaceState(history.state, "", alamat);
      },
      { signal },
    );
  }
  filter.hidden = false;
  terapkan();
}
