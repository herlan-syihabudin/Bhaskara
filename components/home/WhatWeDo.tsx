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
      className="relative overflow-hidden bg-white"
    >
      <div className="container-bbm py-20 sm:py-24 lg:py-28">
        {/* SECTION INTRO */}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              <span aria-hidden="true" className="h-px w-8 bg-emerald-600" />
              Our Services
            </span>

            <h2
              id="what-we-do-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Solusi Konstruksi &amp; Engineering
              <span className="block text-emerald-600">
                untuk Kebutuhan Proyek Anda.
              </span>
            </h2>
          </div>

          <div className="flex flex-col justify-end lg:col-span-5">
            <p className="text-base leading-8 text-slate-600">
              PT Bhaskara Buana Mulya menangani pelaksanaan proyek
              konstruksi industri dan komersial sebagai General
              Contractor, dengan cakupan pekerjaan sipil, struktur,
              mekanikal, elektrikal, plumbing, serta interior.
            </p>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Setiap lingkup pekerjaan dikelola berdasarkan gambar
              kerja, spesifikasi teknis, kebutuhan lapangan, dan
              kesepakatan proyek bersama klien.
            </p>
          </div>
        </div>

        {/* SERVICES CONTENT */}
        <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* FEATURED SERVICE */}
          <div className="relative flex flex-col justify-between overflow-hidden border border-emerald-400/20 bg-slate-950 p-7 text-white sm:p-10 lg:col-span-5 lg:min-h-[440px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-emerald-400/20"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  Main Service
                </span>
                <span className="text-sm font-medium tabular-nums text-white/60">
                  {featured.number}
                </span>
              </div>

              <h3 className="mt-12 max-w-md text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                {featured.title}
              </h3>

              <p className="mt-3 text-sm font-medium text-emerald-400">
                {featured.subtitle}
              </p>

              <p className="mt-6 max-w-md text-sm leading-7 text-slate-300">
                {featured.desc}
              </p>
            </div>

            <div className="relative z-10 mt-12 border-t border-white/15 pt-6">
              <Link
                href={`/capabilities/${featured.slug}`}
                className="group inline-flex items-center gap-3 text-sm font-semibold text-white transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                Pelajari Layanan
                <span
                  aria-hidden="true"
                  className="text-lg transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* SUPPORTING SERVICES */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Engineering &amp; Construction Works
              </span>
              <span className="text-xs tabular-nums text-slate-500">
                02 — 04
              </span>
            </div>

            <div>
              {supporting.map((item) => (
                <Link
                  key={item.slug}
                  href={`/capabilities/${item.slug}`}
                  className="group grid gap-3 border-b border-slate-200 px-2 py-7 transition-colors hover:border-emerald-600 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:grid-cols-[48px_1fr_auto] sm:gap-5 sm:px-3"
                >
                  <span className="pt-1 text-sm font-medium tabular-nums text-emerald-600">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-600 sm:text-2xl">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-emerald-600">
                      {item.subtitle}
                    </p>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                      {item.desc}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-800 transition-colors group-hover:text-emerald-600">
                      Pelajari Layanan
                      <span
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-xl text-slate-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-1 group-hover:text-emerald-600 sm:block"
                  >
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* INDUSTRIAL SUPPLY SUPPORT */}
        <div className="mt-16 grid gap-6 border-y border-slate-200 py-9 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
              Additional Project Support
            </span>

            <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Industrial Supply &amp; Procurement
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Pengadaan material konstruksi, komponen mekanikal-elektrikal,
              dan perlengkapan industri sesuai spesifikasi serta jadwal proyek.
            </p>
          </div>

          <div className="md:col-span-4 md:text-right">
            <Link
              href="/services"
              className="inline-flex min-h-[46px] items-center justify-center gap-3 border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-600 hover:bg-emerald-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Lihat Layanan Supply
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* DELIVERY STATEMENT */}
        <div className="mt-12 grid gap-5 sm:grid-cols-[180px_1fr] sm:gap-10">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Project Execution
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Eksekusi mengacu pada gambar kerja (shop drawing), spesifikasi
            teknis, dan kontrak—didukung inspeksi mutu berkala, prosedur K3,
            serta pelaporan progres hingga serah terima.
          </p>
        </div>
      </div>
    </section>
  );
}
