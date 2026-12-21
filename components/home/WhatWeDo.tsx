import Link from "next/link";

const services = [
  {
    number: "01",
    slug: "general-contracting",
    title: "General Contracting",
    subtitle: "Kontraktor Utama (Main Contractor)",
    desc: "Pengelolaan pelaksanaan proyek mulai dari klarifikasi lingkup pekerjaan, mobilisasi sumber daya, koordinasi tenaga kerja dan material, pemantauan progres, hingga penyelesaian dan serah terima.",
    featured: true,
  },
  {
    number: "02",
    slug: "mep-engineering",
    title: "Mechanical, Electrical & Plumbing",
    subtitle: "Instalasi Utilitas & MEP",
    desc: "Pekerjaan panel dan distribusi daya, jaringan perpipaan, tata udara, serta integrasi utilitas untuk fasilitas produksi maupun komersial.",
  },
  {
    number: "03",
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Sipil, Pondasi & Struktur Baja",
    desc: "Pekerjaan pondasi, beton bertulang, fabrikasi-ereksi struktur baja, serta infrastruktur pendukung kawasan industri dan komersial.",
  },
  {
    number: "04",
    slug: "interior-fit-out",
    title: "Interior & Fit-Out",
    subtitle: "Penataan & Finishing Ruang",
    desc: "Pekerjaan partisi, plafon, lantai, dan finishing untuk kantor manajemen, area operasional, serta ruang komersial.",
  },
] as const;

export default function WhatWeDo() {
  const featured = services[0];
  const supporting = services.slice(1);

  return (
    <section
      id="what-we-do"
      aria-labelledby="what-we-do-heading"
      className="relative overflow-hidden bg-[#0B1320] text-white"
    >
      {/* PROJECT BACKGROUND IMAGE */}
      <img
        src="/projects/factory-bekasi/overview-knt21.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 grayscale contrast-125 mix-blend-luminosity"
      />

      {/* DARK OVERLAY */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/70 to-[#0B1320]/80"
      />

      {/* SUBTLE ARCHITECTURAL DRAFTING GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_60%,transparent_100%)]"
      />

      <div className="container-bbm relative z-10 py-24 sm:py-28 lg:py-32">
        {/* SECTION INTRO */}
        <div className="grid gap-10 border-b border-white/15 pb-14 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-400">
              <span aria-hidden="true" className="h-[1.5px] w-8 bg-emerald-400" />
              Our Services
            </span>

            <h2
              id="what-we-do-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-[1.2] tracking-[-0.03em] text-white sm:text-4xl lg:text-[3.25rem]"
            >
              Solusi Konstruksi &amp; Engineering
              <span className="mt-1 block bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-300 bg-clip-text pb-2.5 text-transparent">
                untuk Kebutuhan Proyek Anda.
              </span>
            </h2>
          </div>

          <div className="space-y-4 border-l border-emerald-400/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-base leading-8 text-slate-200">
              PT Bhaskara Buana Mulya menangani pelaksanaan proyek
              konstruksi industri dan komersial sebagai General
              Contractor, dengan cakupan pekerjaan sipil, struktur,
              mekanikal, elektrikal, plumbing, serta interior.
            </p>

            <p className="text-sm leading-7 text-slate-400">
              Setiap lingkup pekerjaan dikelola berdasarkan gambar
              kerja, spesifikasi teknis, kebutuhan lapangan, dan
              kesepakatan proyek bersama klien.
            </p>
          </div>
        </div>

        {/* SERVICES CONTENT */}
        <div className="mt-14 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* FEATURED SERVICE — ARCHITECTURAL MONOLITH */}
          <div className="group/card relative flex flex-col justify-between overflow-hidden border border-emerald-400/30 bg-[#0B1320]/90 p-8 text-white shadow-[0_24px_70px_-28px_rgba(11,19,32,0.65)] backdrop-blur-sm sm:p-11 lg:col-span-5 lg:min-h-[500px]">
            {/* CAD GRID + TOP EMERALD BEAM */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:32px_32px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl transition-opacity duration-500 group-hover/card:opacity-100"
            />

            {/* CORNER REGISTRATION MARKS */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-5 h-3.5 w-3.5 border-r border-t border-emerald-400/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-5 h-3.5 w-3.5 border-b border-l border-white/20"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400">
                  <span className="h-1.5 w-1.5 bg-emerald-400" />
                  Main Service
                </span>

                <span className="font-mono text-xs tracking-[0.2em] tabular-nums text-white/55">
                  {featured.number}
                </span>
              </div>

              <h3 className="mt-10 max-w-md text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl">
                {featured.title}
              </h3>

              <p className="mt-3 text-sm font-medium tracking-wide text-emerald-400/95">
                {featured.subtitle}
              </p>

              <p className="mt-6 max-w-md text-sm leading-[1.8] text-slate-300">
                {featured.desc}
              </p>
            </div>

            <div className="relative z-10 mt-12 border-t border-white/12 pt-6">
              <Link
                href={`/capabilities/${featured.slug}`}
                className="group/link inline-flex items-center gap-3 text-sm font-semibold tracking-wide text-white transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>Pelajari Layanan</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center border border-white/20 text-xs transition-all duration-300 group-hover/link:translate-x-1 group-hover/link:border-emerald-400 group-hover/link:bg-emerald-500 group-hover/link:text-slate-950"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* SUPPORTING SERVICES — EDITORIAL LEDGER */}
          <div className="flex flex-col justify-between border border-white/15 bg-[#0B1320]/80 backdrop-blur-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/15 bg-white/[0.03] px-6 py-4 sm:px-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                Engineering &amp; Construction Works
              </span>

              <span className="font-mono text-xs tracking-[0.16em] tabular-nums text-slate-400">
                02 — 04
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {supporting.map((item) => (
                <Link
                  key={item.slug}
                  href={`/capabilities/${item.slug}`}
                  className="group relative flex items-start justify-between gap-6 px-6 py-7 transition-colors duration-300 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 sm:px-8 sm:py-8"
                >
                  {/* LEFT ACTIVE ACCENT RAIL */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-emerald-400 transition-transform duration-300 group-hover:scale-y-100"
                  />

                  <div className="grid flex-1 gap-3 sm:grid-cols-[44px_1fr] sm:gap-5">
                    <span className="pt-1 font-mono text-xs font-semibold tracking-[0.16em] tabular-nums text-emerald-400">
                      {item.number}
                    </span>

                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-white transition-colors duration-200 group-hover:text-emerald-400 sm:text-2xl">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium tracking-wide text-emerald-400/90">
                        {item.subtitle}
                      </p>

                      <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                        {item.desc}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-200 transition-colors group-hover:text-emerald-400">
                        Pelajari Layanan
                        <span
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 bg-white/5 text-sm text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950"
                  >
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* INDUSTRIAL SUPPLY SUPPORT — RECESSED SPECIFICATION BAR */}
        <div className="mt-12 grid gap-6 border border-white/15 bg-[#0B1320]/70 px-6 py-8 backdrop-blur-sm md:grid-cols-12 md:items-center sm:px-9 sm:py-9">
          <div className="md:col-span-8">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
              <span className="h-1.5 w-1.5 bg-emerald-400" />
              Additional Project Support
            </span>

            <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
              Industrial Supply &amp; Procurement
            </h3>

            <p className="mt-2.5 max-w-2xl text-sm leading-7 text-slate-300">
              Dukungan pengadaan material, peralatan, komponen
              mekanikal dan elektrikal, serta kebutuhan industri
              lainnya berdasarkan spesifikasi dan permintaan proyek.
            </p>
          </div>

          <div className="md:col-span-4 md:text-right">
            <Link
              href="/services"
              className="group/btn inline-flex min-h-[48px] items-center justify-center gap-3 border border-white/40 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Lihat Layanan Supply</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover/btn:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>

        {/* DELIVERY STATEMENT — STRUCTURED FOOTNOTE */}
        <div className="mt-10 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-[200px_1fr] sm:gap-10">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Project Execution
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-300">
            Pelaksanaan pekerjaan mengacu pada ruang lingkup,
            gambar kerja, spesifikasi teknis, dan persyaratan
            proyek yang disepakati bersama klien. Koordinasi
            lapangan, pengawasan pekerjaan, keselamatan kerja,
            serta kualitas pelaksanaan menjadi bagian dari
            pengelolaan proyek.
          </p>
        </div>
      </div>
    </section>
  );
}
