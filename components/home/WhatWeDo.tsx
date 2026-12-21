import Link from "next/link";

const services = [
  {
    number: "01",
    slug: "general-contracting",
    title: "General Contracting",
    subtitle: "Kontraktor Utama (Main Contractor)",
    desc: "Mengelola alur proyek dari klarifikasi lingkup, mobilisasi, koordinasi subkon dan material, hingga serah terima.",
    featured: true,
  },
  {
    number: "02",
    slug: "mep-engineering",
    title: "Mechanical, Electrical & Plumbing",
    subtitle: "Instalasi Utilitas & MEP",
    desc: "Panel daya, jalur kabel, perpipaan, tata udara, dan integrasi utilitas untuk fasilitas produksi maupun komersial.",
  },
  {
    number: "03",
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Sipil, Pondasi & Struktur Baja",
    desc: "Pondasi, beton bertulang, fabrikasi serta ereksi baja, dan infrastruktur pendukung kawasan industri.",
  },
  {
    number: "04",
    slug: "interior-fit-out",
    title: "Interior & Fit-Out",
    subtitle: "Penataan & Finishing Ruang",
    desc: "Partisi, plafon, lantai, dan finishing untuk ruang manajemen, area kerja, serta fasilitas komersial.",
  },
] as const;

export default function WhatWeDo() {
  const featured = services[0];
  const supporting = services.slice(1);

  return (
    <section
      id="what-we-do"
      aria-labelledby="what-we-do-heading"
      className="relative overflow-hidden border-t border-slate-200 bg-white text-[#0B1320]"
    >
      {/* SUBTLE DRAFTING GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a06_1px,transparent_1px),linear-gradient(to_bottom,#0f172a06_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_85%_65%_at_50%_0%,#000_60%,transparent_100%)]"
      />

      <div className="container-bbm relative z-10 py-24 sm:py-28 lg:py-32">
        {/* SECTION INTRO */}
        <div className="grid gap-10 border-b border-slate-200 pb-14 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1F7A5C]">
              <span aria-hidden="true" className="h-[1.5px] w-8 bg-[#1F7A5C]" />
              Our Services
            </span>

            <h2
              id="what-we-do-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-[1.16] tracking-[-0.035em] text-[#0B1320] sm:text-4xl lg:text-[3.25rem]"
            >
              Solusi Konstruksi &amp; Engineering
              <span className="mt-1 block text-slate-500">
                untuk Kebutuhan Proyek Anda.
              </span>
            </h2>
          </div>

          <div className="space-y-4 border-l border-[#1F7A5C]/45 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-base leading-8 text-slate-700">
              PT Bhaskara Buana Mulya mengerjakan proyek industri dan
              komersial sebagai General Contractor, mencakup sipil, struktur,
              MEP, serta interior.
            </p>

            <p className="text-sm leading-7 text-slate-500">
              Setiap paket disusun mengikuti gambar kerja, spesifikasi teknis,
              dan kesepakatan di lapangan.
            </p>
          </div>
        </div>

        {/* SERVICES CONTENT */}
        <div className="mt-14 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* FEATURED SERVICE — DARK ANCHOR MONOLITH */}
          <div className="group/card relative flex flex-col justify-between overflow-hidden border border-slate-800 bg-[#0B1320] p-8 text-white shadow-[0_24px_70px_-30px_rgba(11,19,32,0.45)] sm:p-11 lg:col-span-5 lg:min-h-[500px]">
            <img
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 grayscale contrast-125 mix-blend-luminosity transition-transform duration-700 ease-out group-hover/card:scale-[1.03]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/72 to-[#0B1320]/82"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
            />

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

                <span className="font-mono text-xs tracking-[0.2em] tabular-nums text-white/60">
                  {featured.number}
                </span>
              </div>

              <h3 className="mt-10 max-w-md text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl">
                {featured.title}
              </h3>

              <p className="mt-3 text-sm font-medium tracking-wide text-emerald-400">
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

          {/* SUPPORTING SERVICES — LIGHT EDITORIAL LEDGER */}
          <div className="flex flex-col justify-between border border-slate-200 bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-6 py-4 sm:px-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600">
                Engineering &amp; Construction Works
              </span>

              <span className="font-mono text-xs tracking-[0.16em] tabular-nums text-slate-500">
                02 — 04
              </span>
            </div>

            <div className="divide-y divide-slate-200">
              {supporting.map((item) => (
                <Link
                  key={item.slug}
                  href={`/capabilities/${item.slug}`}
                  className="group relative flex items-start justify-between gap-6 px-6 py-7 transition-colors duration-300 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F7A5C] sm:px-8 sm:py-8"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-[#1F7A5C] transition-transform duration-300 group-hover:scale-y-100"
                  />

                  <div className="grid flex-1 gap-3 sm:grid-cols-[44px_1fr] sm:gap-5">
                    <span className="pt-1 font-mono text-xs font-semibold tracking-[0.16em] tabular-nums text-[#1F7A5C]">
                      {item.number}
                    </span>

                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#0B1320] transition-colors duration-200 group-hover:text-[#1F7A5C] sm:text-2xl">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium tracking-wide text-[#1F7A5C]">
                        {item.subtitle}
                      </p>

                      <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                        {item.desc}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0B1320] transition-colors group-hover:text-[#1F7A5C]">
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
                    className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-slate-200 bg-white text-sm text-slate-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-[#1F7A5C] group-hover:bg-[#1F7A5C] group-hover:text-white"
                  >
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* INDUSTRIAL SUPPLY SUPPORT — RECESSED SPECIFICATION BAR */}
        <div className="mt-12 grid gap-6 border border-slate-200 bg-[#F8FAFC] px-6 py-8 md:grid-cols-12 md:items-center sm:px-9 sm:py-9">
          <div className="md:col-span-8">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F7A5C]">
              <span className="h-1.5 w-1.5 bg-[#1F7A5C]" />
              Additional Project Support
            </span>

            <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.02em] text-[#0B1320] sm:text-2xl">
              Industrial Supply &amp; Procurement
            </h3>

            <p className="mt-2.5 max-w-2xl text-sm leading-7 text-slate-600">
              Pengadaan material, peralatan, dan komponen mekanikal-elektrikal
              sesuai spesifikasi serta jadwal kirim proyek.
            </p>
          </div>

          <div className="md:col-span-4 md:text-right">
            <Link
              href="/services"
              className="group/btn inline-flex min-h-[48px] items-center justify-center gap-3 border border-[#0B1320] bg-[#0B1320] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-[#1F7A5C] hover:bg-[#1F7A5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A5C]"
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
        <div className="mt-10 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-[200px_1fr] sm:gap-10">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Project Execution
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Pelaksanaan mengacu pada lingkup kontrak, gambar kerja,
            spesifikasi teknis, serta disiplin K3 dan mutu di lapangan.
          </p>
        </div>
      </div>
    </section>
  );
}
