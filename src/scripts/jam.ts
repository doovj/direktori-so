const formatTanggal = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" });
const formatJam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

export function pasangJam(signal: AbortSignal): void {
  const elemen = document.querySelector<HTMLTimeElement>("[data-jam]");
  if (!elemen) return;

  let pengatur = 0;
  const perbarui = (): void => {
    const kini = new Date();
    const tanggal = document.createElement("span");
    tanggal.className = "tanggal";
    tanggal.textContent = `${formatTanggal.format(kini)} `;
    elemen.replaceChildren(tanggal, formatJam.format(kini));
    elemen.dateTime = kini.toISOString();
    // Tepat di pergantian menit berikutnya, bukan setiap detik.
    pengatur = window.setTimeout(perbarui, 60_000 - (kini.getTime() % 60_000) + 20);
  };
  perbarui();
  signal.addEventListener("abort", () => window.clearTimeout(pengatur));
}
