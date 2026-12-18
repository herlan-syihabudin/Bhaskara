import Link from "next/link";

const items = [
  {
    slug: "general-contracting",
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    desc: "Pelaksanaan proyek secara menyeluruh mulai dari perencanaan pekerjaan, koordinasi tenaga kerja dan material, pengendalian pelaksanaan, hingga penyelesaian dan serah terima proyek.",
    core: true,
  },
  {
    slug: "mep-engineering",
    title: "Mechanical, Electrical & Plumbing",
    subtitle: "MEP Works",
    desc: "Pekerjaan mekanikal, elektrikal, dan plumbing meliputi instalasi sistem utilitas, peralatan mekanikal, kelistrikan, serta jaringan perpipaan untuk fasilitas industri dan komersial.",
    core: true,
  },
  {
    slug: "steel-civil-works",
    title: "Steel & Civil Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pekerjaan konstruksi sipil dan struktur, termasuk pekerjaan beton, pondasi, struktur baja, bangunan, serta infrastruktur pendukung proyek.",
    core: true,
  },
  {
    slug: "interior-fit-out",
    title: "Interior & Fit-Out",
    subtitle: "Pekerjaan Interior",
    desc: "Pekerjaan interior dan fit-out untuk fasilitas industri maupun komersial, mencakup penataan ruang, pekerjaan finishing, dan kebutuhan ruang operasional.",
    core: false,
  },
];

export default function WhatWeDo() {
  return (
    <section className="bg-slate-950">
      <div className="container-bbm py-20 sm:py-24 lg:py-28">

        {/* ================= HEADER ================= */}

        <div className="max-w-3xl">
          <span className="badge text-emerald-400">
            LAYANAN KAMI • OUR SERVICES
          </span>

          <h2 className="mt-4 text-white">
            Solusi Konstruksi dan Engineering
            <span className="block">
              untuk Proyek Industri dan Komersial
            </span>
          </h2>

          <p className="mt-5 text-slate-300">
            PT Bhaskara Buana Mulya menyediakan layanan general
            contracting dan engineering dengan cakupan pekerjaan
            sipil, mekanikal, elektrikal, plumbing, serta pekerjaan
            pendukung konstruksi.
          </p>

          <p className="mt-3 max-w-2xl text-sm text-slate-400">
            Kami mendukung pelaksanaan proyek melalui koordinasi
            teknis, pengelolaan pekerjaan lapangan, pengadaan
            material, dan pengendalian pelaksanaan sesuai ruang
            lingkup serta spesifikasi proyek.
          </p>
        </div>

        {/* ================= SERVICES GRID ================= */}

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {items.map((x) => (
            <Link
              key={x.slug}
              href={`/capabilities/${x.slug}`}
              aria-label={`Lihat layanan ${x.title}`}
              className={`group flex h-full flex-col rounded-none border p-6 sm:p-7 transition-all
                hover:-translate-y-1
                focus-visible:outline focus-visible:outline-2
                focus-visible:outline-offset-4 focus-visible:outline-emerald-400
                ${
                  x.core
                    ? "border-white/25 bg-white/[0.04] hover:border-emerald-400/60 hover:bg-white/[0.07]"
                    : "border-white/10 bg-transparent hover:border-emerald-400/40 hover:bg-white/[0.03]"
                }
              `}
            >
              {x.core && (
                <span className="badge mb-3 block text-emerald-400">
                  CORE SERVICE
                </span>
              )}

              <h3 className="text-lg text-white">
                {x.title}
              </h3>

              <p className="mt-2 text-xs font-medium text-emerald-400">
                {x.subtitle}
              </p>

              <p className="mt-4 flex-grow text-sm leading-relaxed text-slate-400">
                {x.desc}
              </p>

              <div className="mt-6 text-sm font-semibold text-white transition-colors group-hover:text-emerald-400">
                Pelajari Layanan
                <span aria-hidden="true"> →</span>
              </div>
            </Link>
          ))}

        </div>

        {/* ================= INDUSTRIAL SUPPLY ================= */}

        <div className="mt-12 rounded-none border border-white/10 bg-white/[0.03] p-6 sm:p-8">

          <div className="grid items-center gap-6 md:grid-cols-12">

            <div className="md:col-span-9">
              <span className="badge text-emerald-400">
                PROJECT SUPPORT
              </span>

              <h3 className="mt-3 text-xl text-white">
                Industrial Supply & Procurement Support
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Selain pekerjaan konstruksi dan engineering, kami
                mendukung kebutuhan proyek melalui pengadaan
                material, peralatan, komponen mekanikal dan elektrikal,
                serta kebutuhan industri lainnya sesuai spesifikasi
                dan permintaan proyek.
              </p>
            </div>

            <div className="md:col-span-3 md:text-right">
              <Link
                href="/services"
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border border-emerald-400/60 px-5 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-400 hover:text-slate-950"
              >
                Lihat Layanan Supply
              </Link>
            </div>

          </div>
        </div>

        {/* ================= DELIVERY STATEMENT ================= */}

        <div className="mt-16 max-w-3xl border-t border-white/10 pt-8">

          <p className="text-sm leading-relaxed text-slate-500">
            Setiap pekerjaan dilaksanakan berdasarkan ruang lingkup,
            gambar kerja, spesifikasi teknis, dan persyaratan proyek
            yang disepakati bersama klien. Koordinasi lapangan,
            pengawasan pekerjaan, keselamatan kerja, serta kualitas
            pelaksanaan menjadi bagian dari proses pengelolaan proyek.
          </p>

        </div>

      </div>
    </section>
  );
}
