
import Link from "next/link";

const capabilities = [
  {
    slug: "general-contracting",
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    desc: "Pengelolaan dan pelaksanaan proyek secara terintegrasi, mulai dari perencanaan, koordinasi engineering, pengadaan, pengelolaan subcontractor, hingga pengawasan dan penyelesaian pekerjaan.",
  },
  {
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pekerjaan konstruksi sipil dan struktur yang mencakup pondasi, pekerjaan beton, struktur baja, serta infrastruktur pendukung untuk fasilitas industri dan komersial.",
  },
  {
    slug: "mep-engineering",
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    desc: "Pekerjaan mekanikal, elektrikal, dan plumbing untuk mendukung kebutuhan utilitas, instalasi teknis, serta operasional bangunan dan fasilitas industri.",
  },
  {
    slug: "interior-fit-out",
    title: "Interior Fit-Out & Facility Upgrade",
    subtitle: "Pekerjaan Interior dan Peningkatan Fasilitas",
    desc: "Pekerjaan interior, penyesuaian ruang, finishing, dan koordinasi instalasi pendukung untuk kebutuhan fasilitas perkantoran, komersial, maupun industri.",
  },
  {
    slug: "renovation-modification",
    title: "Renovation & Brownfield Works",
    subtitle: "Renovasi dan Modifikasi Fasilitas",
    desc: "Pekerjaan renovasi, modifikasi, perluasan, dan peningkatan fasilitas eksisting dengan mempertimbangkan kondisi lapangan serta aktivitas operasional yang berlangsung.",
  },
];

export default function CapabilitiesPage() {
  return (
    <section className="bg-white">
      <div className="container-bbm py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            CAPABILITIES • KAPABILITAS
          </span>

          <h1 className="mt-6">
            Construction & Engineering
            <span className="block">
              Capabilities
            </span>
          </h1>

          <p className="mt-6 text-lg text-gray-700 leading-relaxed">
            PT Bhaskara Buana Mulya merupakan General Contractor
            yang mendukung pelaksanaan proyek industri dan
            komersial melalui koordinasi berbagai disiplin
            pekerjaan konstruksi dan engineering.
          </p>

          <p className="mt-4 text-sm text-gray-600 max-w-2xl leading-relaxed">
            Dengan pendekatan sebagai Main Contractor, BBM
            mengintegrasikan perencanaan pekerjaan, koordinasi
            teknis, pengadaan sumber daya, dan pelaksanaan
            proyek sesuai lingkup serta kebutuhan klien.
          </p>
        </div>

        {/* CAPABILITY MATRIX */}
        <div className="mt-20 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => (
            <div
              key={cap.slug}
              className="card p-8 flex flex-col
                         transition hover:shadow-md hover:-translate-y-0.5"
            >
              <h3 className="text-lg text-gray-900">
                {cap.title}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {cap.subtitle}
              </p>

              <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                {cap.desc}
              </p>

              <div className="mt-auto pt-6">
                <Link
                  href={`/capabilities/${cap.slug}`}
                  className="text-sm font-medium text-gray-900
                             border-b border-gray-900
                             hover:opacity-80 transition"
                >
                  Lihat Detail Kapabilitas →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* DELIVERY MODEL */}
        <div className="mt-24 max-w-4xl border-t border-gray-200 pt-12">
          <span className="badge">
            PROJECT DELIVERY
          </span>

          <h2 className="mt-4 text-2xl font-semibold">
            Model Pelaksanaan Proyek
          </h2>

          <p className="mt-6 text-gray-600 leading-relaxed">
            Model kerja sama dan pelaksanaan proyek disesuaikan
            dengan lingkup pekerjaan, kondisi lapangan,
            kompleksitas teknis, serta kebutuhan masing-masing
            klien.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 text-sm text-gray-700">
            <li>
              • General Contracting untuk proyek konstruksi
            </li>
            <li>
              • Greenfield dan Brownfield Works
            </li>
            <li>
              • Renovation, Modification & Facility Upgrade
            </li>
            <li>
              • Koordinasi multi-disiplin pekerjaan konstruksi
            </li>
          </ul>

          <p className="mt-6 text-xs text-gray-500">
            Design & Build dapat dipertimbangkan untuk lingkup
            pekerjaan tertentu berdasarkan kebutuhan proyek,
            kesiapan desain, dan kesepakatan kontrak.
          </p>
        </div>

        {/* INDUSTRY FOCUS */}
        <div className="mt-20 max-w-4xl border-t border-gray-200 pt-12">
          <span className="badge">
            INDUSTRY FOCUS
          </span>

          <h2 className="mt-4 text-2xl font-semibold">
            Sektor Industri dan Komersial
          </h2>

          <p className="mt-6 text-gray-600">
            Kapabilitas BBM diarahkan untuk mendukung kebutuhan
            konstruksi, pengembangan, dan peningkatan fasilitas
            pada berbagai sektor.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 text-sm text-gray-700">
            <li>• Manufacturing & Industrial Facilities</li>
            <li>• Warehouse & Logistics Facilities</li>
            <li>• Commercial Buildings & Offices</li>
            <li>• Facility Renovation & Infrastructure</li>
          </ul>

          <p className="mt-6 text-xs text-gray-500">
            Berbasis di Bekasi, BBM mendukung pelaksanaan
            proyek di wilayah Jabodetabek dan berbagai wilayah
            lainnya sesuai kebutuhan serta lingkup pekerjaan.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-24 max-w-3xl border-t border-gray-200 pt-10">
          <h2 className="text-xl font-semibold">
            Discuss Your Project
          </h2>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed">
            Memiliki kebutuhan proyek konstruksi, engineering,
            atau peningkatan fasilitas? Diskusikan lingkup
            pekerjaan dan kebutuhan teknis bersama tim BBM.
          </p>

          <Link
            href="/contact"
            className="inline-block mt-5 text-sm font-medium
                       text-gray-900 border-b border-gray-900
                       hover:opacity-80 transition"
          >
            Konsultasikan Proyek Anda →
          </Link>
        </div>

      </div>
    </section>
  );
}
