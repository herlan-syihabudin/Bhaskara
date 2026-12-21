const points = [
  {
    number: "01",
    title: "Engineering-Led Execution",
    subtitle: "Pelaksanaan Berbasis Engineering",
    desc: "Setiap proyek didukung perencanaan teknis, koordinasi gambar kerja, spesifikasi, dan metode pelaksanaan. Pendekatan ini membantu memastikan pekerjaan berjalan sesuai kebutuhan teknis dan kondisi lapangan.",
  },
  {
    number: "02",
    title: "Integrated Project Management",
    subtitle: "Pengelolaan Proyek Terintegrasi",
    desc: "Sebagai Main Contractor, kami mengoordinasikan berbagai disiplin pekerjaan, tenaga kerja, material, subkontraktor, serta aktivitas lapangan berdasarkan ruang lingkup dan kebutuhan proyek.",
  },
  {
    number: "03",
    title: "Safety & Quality Control",
    subtitle: "Keselamatan dan Pengendalian Mutu",
    desc: "Aspek Health, Safety & Environment (HSE) dan Quality Control menjadi bagian dari pelaksanaan pekerjaan melalui pengawasan lapangan, pemeriksaan pekerjaan, dan penerapan prosedur keselamatan sesuai persyaratan proyek.",
  },
  {
    number: "04",
    title: "Cost & Schedule Management",
    subtitle: "Pengendalian Biaya dan Waktu",
    desc: "Perencanaan pekerjaan, pengaturan urutan pelaksanaan, pengendalian kebutuhan material, serta pemantauan progres digunakan untuk membantu menjaga kesesuaian pekerjaan terhadap anggaran dan jadwal yang disepakati.",
  },
] as const;

export default function WhyBBM() {
  return (
    <section
      id="why-bhaskara"
      aria-labelledby="why-bhaskara-heading"
      className="relative overflow-hidden border-y border-slate-200/90 bg-slate-50/90"
    >
      {/* SUBTLE ARCHITECTURAL GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a07_1px,transparent_1px),linear-gradient(to_bottom,#0f172a07_1px,transparent_1px)] bg-[size:64px_64px]"
      />

      <div className="container-bbm relative z-10 py-24 sm:py-28 lg:py-32">
        {/* INTRO */}
        <div className="grid gap-8 border-b border-slate-200 pb-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
              <span aria-hidden="true" className="h-[1.5px] w-8 bg-emerald-600" />
              WHY BHASKARA
            </p>

            <h2
              id="why-bhaskara-heading"
              className="mt-5 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-[2.75rem]"
            >
              Pengelolaan Proyek Terintegrasi
              <span className="mt-1 block text-slate-700">
                dengan Pendekatan Engineering
              </span>
            </h2>
          </div>

          <div className="border-l border-emerald-600/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-sm leading-7 text-slate-600 sm:text-[15px]">
              Perencanaan teknis, pengadaan material, tenaga kerja, dan
              eksekusi lapangan disatukan dalam satu alur koordinasi
              lintas disiplin dari persiapan hingga serah terima.
            </p>
          </div>
        </div>

        {/* DIFFERENTIATION GRID */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {points.map((p) => (
            <article
              key={p.number}
              className="group relative flex flex-col justify-between overflow-hidden border border-slate-200/90 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_18px_45px_-28px_rgba(15,23,42,0.35)] sm:p-7"
            >
              {/* TOP ACCENT BAR */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-slate-200 transition-colors duration-300 group-hover:bg-emerald-600"
              />

              <div>
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold tracking-[0.18em] tabular-nums text-emerald-700">
                    {p.number}
                  </span>
                  <span className="h-px flex-1 bg-slate-200 transition-colors duration-300 group-hover:bg-emerald-600/40" />
                </div>

                <h3 className="text-base font-semibold leading-snug tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-emerald-800">
                  {p.title}
                </h3>

                <p className="mt-1.5 text-xs font-medium text-emerald-700/90">
                  {p.subtitle}
                </p>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {p.desc}
                </p>
              </div>

              <div className="mt-7 border-t border-slate-100 pt-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Control Pillar {p.number}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* CLOSING */}
        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Seluruh tahapan dikawal melalui koordinasi engineering,
            pengawasan lapangan, dan pengendalian mutu sesuai ruang
            lingkup serta kesepakatan kontrak.
          </p>
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
            Scope · Spec · Schedule
          </span>
        </div>
      </div>
    </section>
  );
}
