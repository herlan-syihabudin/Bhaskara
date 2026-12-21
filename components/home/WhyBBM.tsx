const points = [
  {
    number: "01",
    title: "Engineering-Led Execution",
    subtitle: "Kesiapan Gambar & Metode",
    desc: "Peninjauan gambar kerja, spesifikasi, dan urutan eksekusi sejak awal agar revisi di lapangan tidak melebar.",
  },
  {
    number: "02",
    title: "Integrated Project Management",
    subtitle: "Satu Jalur Koordinasi",
    desc: "Menyatukan jadwal tenaga kerja, subkontraktor, dan material di bawah satu kendali sesuai lingkup kontrak.",
  },
  {
    number: "03",
    title: "Safety & Quality Control",
    subtitle: "Disiplin HSE & Inspeksi",
    desc: "Pengawasan harian, pengecekan mutu bertahap, serta kepatuhan prosedur keselamatan yang mengikuti aturan area.",
  },
  {
    number: "04",
    title: "Cost & Schedule Management",
    subtitle: "Kontrol Anggaran & Waktu",
    desc: "Pemantauan progres, alokasi material, dan klarifikasi perubahan lingkup untuk menjaga target serah terima.",
  },
] as const;

export default function WhyBBM() {
  return (
    <section
      id="why-bhaskara"
      aria-labelledby="why-bhaskara-heading"
      className="relative overflow-hidden border-t border-white/10 bg-[#0E1826] text-white"
    >
      {/* SUBTLE ARCHITECTURAL GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
      />

      <div className="container-bbm relative z-10 py-24 sm:py-28 lg:py-32">
        {/* INTRO */}
        <div className="grid gap-8 border-b border-white/12 pb-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-400">
              <span aria-hidden="true" className="h-[1.5px] w-8 bg-emerald-400" />
              Why Bhaskara
            </p>

            <h2
              id="why-bhaskara-heading"
              className="mt-5 text-3xl font-medium leading-[1.15] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.75rem]"
            >
              Pengelolaan Proyek Terintegrasi
              <span className="mt-1 block text-slate-400">
                dengan Pendekatan Engineering
              </span>
            </h2>
          </div>

          <div className="border-l border-emerald-400/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-sm leading-7 text-slate-300 sm:text-[15px]">
              Perencanaan teknis, material, tenaga kerja, dan eksekusi
              lapangan disatukan dalam satu alur koordinasi dari persiapan
              hingga serah terima.
            </p>
          </div>
        </div>

        {/* DIFFERENTIATION GRID */}
        <div className="mt-12 grid gap-px border border-white/12 bg-white/12 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <article
              key={p.number}
              className="group relative flex flex-col justify-between overflow-hidden bg-[#0B1320] p-6 transition-colors duration-300 hover:bg-[#101C2B] sm:p-7"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-white/10 transition-colors duration-300 group-hover:bg-emerald-400"
              />

              <div>
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold tracking-[0.18em] tabular-nums text-emerald-400">
                    {p.number}
                  </span>
                  <span className="h-px flex-1 bg-white/10 transition-colors duration-300 group-hover:bg-emerald-400/40" />
                </div>

                <h3 className="text-base font-semibold leading-snug tracking-[-0.015em] text-white transition-colors group-hover:text-emerald-300">
                  {p.title}
                </h3>

                <p className="mt-1.5 text-xs font-medium text-emerald-400/90">
                  {p.subtitle}
                </p>

                <p className="mt-4 text-sm leading-7 text-slate-300">
                  {p.desc}
                </p>
              </div>

              <div className="mt-7 border-t border-white/10 pt-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 transition-colors group-hover:text-emerald-400">
                  Control Pillar {p.number}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* CLOSING */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-sm leading-7 text-slate-300">
            Seluruh tahapan dikawal lewat koordinasi engineering, supervisi
            lapangan, dan kontrol mutu sesuai kontrak proyek.
          </p>
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Scope · Spec · Schedule
          </span>
        </div>
      </div>
    </section>
  );
}
