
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
    desc: "Pekerjaan pondasi, beton bertulang, fabrikasi dan ereksi struktur baja, serta infrastruktur pendukung kawasan industri dan komersial.",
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
      className="relative isolate overflow-hidden border-y border-slate-200 bg-[#F8FAFC] text-[#0B1320]"
    >
      {/* SUBTLE ARCHITECTURAL GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a05_1px,transparent_1px),linear-gradient(to_bottom,#0f172a05_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(to_bottom,#000_0%,transparent_85%)]"
      />

      <div className="container-bbm relative z-10 py-20 sm:py-24 lg:py-28">

        {/* SECTION INTRO */}
        <div className="grid gap-8 border-b border-slate-200 pb-12 lg:grid-cols-12 lg:items-end lg:gap-14 lg:pb-16">

          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#1F7A5C] sm:text-[11px]">
              <span
                aria-hidden="true"
                className="h-px w-9 bg-[#1F7A5C]"
              />
              Our Services
            </span>

            <h2
              id="what-we-do-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-[1.13] tracking-[-0.04em] text-[#0B1320] sm:text-4xl lg:text-[3.4rem]"
            >
              Solusi Konstruksi &amp; Engineering
              <span className="mt-1 block text-slate-500">
                untuk Fasilitas Industri dan Komersial.
              </span>
            </h2>
          </div>

          <div className="border-l border-[#1F7A5C]/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-sm leading-7 text-slate-700 sm:text-[15px] sm:leading-8">
              PT Bhaskara Buana Mulya menangani pelaksanaan proyek
              konstruksi industri dan komersial sebagai General
              Contractor, dengan cakupan pekerjaan sipil, struktur,
              mekanikal, elektrikal, plumbing, serta interior.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Setiap lingkup pekerjaan dikelola berdasarkan gambar
              kerja, spesifikasi teknis, kebutuhan lapangan, dan
              kesepakatan proyek bersama klien.
            </p>
          </div>
        </div>

        {/* SERVICES CONTENT */}
        <div className="mt-12 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:items-stretch lg:gap-7">

          {/* FEATURED SERVICE */}
          <article className="group/card relative flex min-h-[430px] flex-col justify-between overflow-hidden border border-[#172536] bg-[#0B1320] p-7 text-white shadow-[0_22px_60px_-32px_rgba(11,19,32,0.4)] sm:min-h-[470px] sm:p-9 lg:col-span-5 lg:min-h-[550px] lg:p-10">

            {/* PROJECT IMAGE */}
            <img
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 grayscale contrast-125 mix-blend-luminosity transition-transform duration-700 group-hover/card:scale-[1.04]"
            />

            {/* IMAGE OVERLAY */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/85 to-[#0B1320]/55"
            />

            {/* TECHNICAL DETAILS */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:36px_36px] opacity-60"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/60 to-transparent"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-5 h-4 w-4 border-r border-t border-emerald-400/60"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-5 h-4 w-4 border-b border-l border-white/25"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 bg-emerald-400" />
                  Main Service
                </span>

                <span className="font-mono text-xs tracking-[0.18em] text-white/55">
                  {featured.number} / 04
                </span>
              </div>

              <h3 className="mt-12 max-w-md text-3xl font-semibold leading-[1.1] tracking-[-0.035em] sm:mt-14 sm:text-4xl lg:text-[2.65rem]">
                {featured.title}
              </h3>

              <p className="mt-4 text-sm font-medium tracking-wide text-emerald-400">
                {featured.subtitle}
              </p>

              <p className="mt-6 max-w-md text-sm leading-7 text-slate-300 sm:text-[15px] sm:leading-8">
                {featured.desc}
              </p>
            </div>

            <div className="relative z-10 mt-12 border-t border-white/15 pt-6">
              <Link
                href={`/capabilities/${featured.slug}`}
                className="group/link inline-flex items-center gap-4 text-sm font-semibold text-white transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>Pelajari Layanan</span>

                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center border border-white/25 text-sm transition-all duration-300 group-hover/link:translate-x-1 group-hover/link:border-emerald-400 group-hover/link:bg-emerald-500 group-hover/link:text-[#0B1320]"
                >
                  →
                </span>
              </Link>
            </div>
          </article>

          {/* SUPPORTING SERVICES */}
          <div className="flex flex-col border border-slate-200 bg-white lg:col-span-7">

            {/* LEDGER HEADER */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-6 py-5 sm:px-8">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.19em] text-slate-600 sm:text-[11px]">
                Engineering &amp; Construction Works
              </span>

              <span className="font-mono text-xs tracking-[0.16em] text-slate-400">
                02 — 04
              </span>
            </div>

            {/* SERVICE ROWS */}
            <div className="grid flex-1 divide-y divide-slate-200">
              {supporting.map((item) => (
                <Link
                  key={item.slug}
                  href={`/capabilities/${item.slug}`}
                  className="group relative flex items-start justify-between gap-5 px-6 py-7 transition-colors duration-300 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F7A5C] sm:px-8 sm:py-8 lg:py-7 xl:py-8"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-[#1F7A5C] transition-transform duration-300 group-hover:scale-y-100"
                  />

                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[40px_1fr] sm:gap-5">
                    <span className="pt-1 font-mono text-xs font-semibold tracking-[0.16em] text-[#1F7A5C]">
                      {item.number}
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold leading-snug tracking-[-0.025em] text-[#0B1320] transition-colors group-hover:text-[#1F7A5C] sm:text-xl xl:text-[1.35rem]">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-[11px] font-semibold tracking-[0.06em] text-[#1F7A5C] sm:text-xs">
                        {item.subtitle}
                      </p>

                      <p className="mt-3 max-w-xl text-[13px] leading-7 text-slate-600 sm:text-sm">
                        {item.desc}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0B1320] transition-colors group-hover:text-[#1F7A5C]">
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
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-slate-200 text-sm text-slate-500 transition-all duration-300 group-hover:border-[#1F7A5C] group-hover:bg-[#1F7A5C] group-hover:text-white"
                  >
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* INDUSTRIAL SUPPLY & PROCUREMENT */}
        <div className="mt-8 grid gap-6 border border-slate-200 bg-white p-6 sm:p-8 md:grid-cols-12 md:items-center lg:mt-10 lg:px-10 lg:py-9">

          <div className="md:col-span-8">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F7A5C] sm:text-[11px]">
              <span className="h-1.5 w-1.5 bg-[#1F7A5C]" />
              Additional Project Support
            </span>

            <h3 className="mt-3 text-xl font-semibold tracking-[-0.025em] text-[#0B1320] sm:text-2xl">
              Industrial Supply &amp; Procurement
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Dukungan pengadaan material, peralatan, dan komponen
              mekanikal-elektrikal berdasarkan spesifikasi serta
              kebutuhan pekerjaan proyek.
            </p>
          </div>

          <div className="md:col-span-4 md:text-right">
            <Link
              href="/services"
              className="group/btn inline-flex min-h-[48px] items-center justify-center gap-3 border border-[#0B1320] bg-[#0B1320] px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:border-[#1F7A5C] hover:bg-[#1F7A5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A5C]"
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

        {/* SECTION FOOTNOTE */}
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-slate-500">
            Construction · Engineering · Project Delivery
          </p>

          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
            PT Bhaskara Buana Mulya
          </span>
        </div>

      </div>
    </section>
  );
}
