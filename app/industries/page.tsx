
import Link from "next/link";
import type { Metadata } from "next";

/* ===============================
   SEO METADATA
================================ */
export const metadata: Metadata = {
  title: "Industries We Serve | General Contractor & Engineering",
  description:
    "PT Bhaskara Buana Mulya provides general contracting, civil, structural, MEP, and engineering services for manufacturing, industrial, warehouse, and commercial facilities in Indonesia.",
  keywords: [
    "industrial construction Indonesia",
    "general contractor Indonesia",
    "industrial contractor Bekasi",
    "manufacturing facility construction",
    "warehouse construction",
    "MEP contractor Indonesia",
    "commercial building contractor",
    "industrial engineering services",
    "PT Bhaskara Buana Mulya",
  ],
};

/* ===============================
   DATA
================================ */
const industries = [
  {
    title: "Manufacturing & Industrial Plants",
    subtitle: "Fasilitas Manufaktur dan Industri",
    desc: "Mendukung kebutuhan konstruksi dan engineering untuk fasilitas manufaktur dan industri, baik pembangunan baru maupun pekerjaan modifikasi pada fasilitas yang sudah beroperasi. Pelaksanaan pekerjaan disesuaikan dengan kondisi lapangan, kebutuhan teknis, dan ruang lingkup proyek.",
    scope: [
      "Factory & production facilities",
      "Process utilities & support buildings",
      "Plant modification & expansion",
      "Phased construction & shutdown works",
    ],
  },
  {
    title: "Warehouse & Logistics Facilities",
    subtitle: "Gudang dan Fasilitas Logistik",
    desc: "Pekerjaan konstruksi dan engineering untuk gudang, pusat distribusi, dan fasilitas logistik yang membutuhkan koordinasi pekerjaan sipil, struktur, instalasi MEP, serta interior sesuai kebutuhan operasional.",
    scope: [
      "Warehouse & distribution centers",
      "Steel structure & building works",
      "Docking areas & loading facilities",
      "MEP installations for logistics facilities",
    ],
  },
  {
    title: "Commercial & Mixed-Use Buildings",
    subtitle: "Bangunan Komersial dan Mixed-Use",
    desc: "Layanan konstruksi, MEP, dan interior untuk bangunan komersial dan fasilitas pendukung kegiatan usaha, mulai dari pekerjaan pembangunan, fit-out, hingga renovasi dan penyesuaian ruang.",
    scope: [
      "Office & commercial buildings",
      "Retail & mixed-use facilities",
      "Interior fit-out & refurbishment",
      "Building services coordination",
    ],
  },
  {
    title: "Institutional & Public Facilities",
    subtitle: "Fasilitas Institusi dan Publik",
    desc: "Pekerjaan konstruksi dan engineering untuk fasilitas institusi dan publik secara selektif, dengan memperhatikan kebutuhan teknis, ketentuan proyek, administrasi, serta persyaratan yang berlaku.",
    scope: [
      "Educational facilities",
      "Healthcare-related buildings",
      "Public & institutional facilities",
      "Renovation & system upgrades",
    ],
  },
];

/* ===============================
   PAGE
================================ */
export default function IndustriesPage() {
  return (
    <section className="bg-white">
      <div className="container-bbm py-20 lg:py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            INDUSTRIES • SEKTOR INDUSTRI
          </span>

          <h1 className="mt-6">
            Industries We Serve
            <span className="block">
              and Support
            </span>
          </h1>

          <p className="mt-8 text-lg leading-relaxed text-gray-800">
            PT Bhaskara Buana Mulya menyediakan layanan
            General Contracting dan Engineering untuk
            berbagai kebutuhan konstruksi industri dan komersial.
            Lingkup pekerjaan mencakup Civil & Structural Works,
            Mechanical, Electrical & Plumbing (MEP), serta
            Interior Works.
          </p>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600">
            Setiap proyek ditangani berdasarkan kebutuhan teknis,
            kondisi fasilitas, ruang lingkup kontrak, dan
            kebutuhan operasional masing-masing sektor.
          </p>
        </div>

        {/* INDUSTRY GRID */}
        <div className="mt-20 grid max-w-5xl gap-8">
          {industries.map((industry) => (
            <div
              key={industry.title}
              className="card p-7 sm:p-10"
            >
              <h2 className="text-xl font-semibold text-gray-900">
                {industry.title}
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-500">
                {industry.subtitle}
              </p>

              <p className="mt-5 max-w-3xl leading-relaxed text-gray-600">
                {industry.desc}
              </p>

              <div className="mt-7">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                  Typical Project Scope
                </h3>

                <ul className="mt-4 grid gap-3 text-sm text-gray-700 md:grid-cols-2">
                  {industry.scope.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* EXECUTION MODEL */}
        <div className="mt-24 max-w-4xl border-t border-gray-200 pt-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            PROJECT EXECUTION
          </span>

          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            Pendekatan Pelaksanaan Proyek di Berbagai Sektor
          </h2>

          <p className="mt-6 text-sm leading-relaxed text-gray-600">
            Terlepas dari sektor industrinya, BBM mengutamakan
            kejelasan ruang lingkup pekerjaan, koordinasi engineering,
            perencanaan sumber daya, pengadaan material, serta
            pengawasan pelaksanaan di lapangan.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Model pelaksanaan dapat disesuaikan untuk pekerjaan
            pembangunan baru (Greenfield), pengembangan fasilitas
            yang sudah beroperasi (Brownfield), renovasi,
            maupun pekerjaan modifikasi berdasarkan kebutuhan
            dan ruang lingkup kontrak.
          </p>
        </div>

        {/* CROSS LINKS */}
        <div className="mt-16 flex flex-wrap gap-x-8 gap-y-5">
          <Link
            href="/capabilities"
            className="border-b border-gray-900 pb-1 text-sm font-medium text-gray-900 transition hover:opacity-70"
          >
            View Our Capabilities →
          </Link>

          <Link
            href="/projects"
            className="border-b border-gray-900 pb-1 text-sm font-medium text-gray-900 transition hover:opacity-70"
          >
            View Selected Projects →
          </Link>

          <Link
            href="/contact"
            className="border-b border-gray-900 pb-1 text-sm font-medium text-gray-900 transition hover:opacity-70"
          >
            Discuss Your Project →
          </Link>
        </div>

        {/* CONFIDENTIALITY */}
        <div className="mt-12 max-w-3xl">
          <p className="text-xs leading-relaxed text-gray-500">
            Informasi sektor industri dan referensi proyek
            disajikan secara umum dengan memperhatikan
            kerahasiaan informasi dan ketentuan Non-Disclosure
            Agreement (NDA), apabila berlaku.
            Referensi proyek lebih lanjut dapat dibahas
            dalam proses tender atau komunikasi pengadaan.
          </p>
        </div>

      </div>
    </section>
  );
}
