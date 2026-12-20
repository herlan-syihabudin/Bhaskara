
const services = [
  {
    number: "01",
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    desc: "Pelaksanaan proyek secara terintegrasi melalui koordinasi pekerjaan, tenaga kerja, material, pengendalian lapangan, hingga penyelesaian dan serah terima proyek.",
  },
  {
    number: "02",
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pekerjaan konstruksi sipil dan struktur yang mencakup persiapan lahan, pondasi, pekerjaan beton, struktur baja, serta infrastruktur pendukung fasilitas.",
  },
  {
    number: "03",
    title: "Electrical & Mechanical Installation",
    subtitle: "Instalasi Elektrikal, Mekanikal & Plumbing",
    desc: "Pekerjaan instalasi elektrikal, mekanikal, dan plumbing untuk mendukung kebutuhan utilitas, operasional, serta infrastruktur bangunan dan fasilitas industri.",
  },
  {
    number: "04",
    title: "Interior Fit-Out & Renovation",
    subtitle: "Interior, Renovasi & Modifikasi Fasilitas",
    desc: "Pekerjaan interior, fit-out, renovasi, dan modifikasi fasilitas yang mencakup partisi, plafon, finishing, penyesuaian ruang, serta peningkatan fungsi bangunan.",
  },
  {
    number: "05",
    title: "Industrial Supply & Procurement",
    subtitle: "Pengadaan Material dan Perlengkapan Industri",
    desc: "Penyediaan dan pengadaan material, perlengkapan elektrikal, komponen teknis, serta kebutuhan pendukung proyek berdasarkan spesifikasi dan kebutuhan operasional klien.",
  },
];

export default function ServiceList() {
  return (
    <section className="bg-white">
      <div className="container-bbm py-24">
        {/* HEADER */}
        <div className="max-w-2xl">
          <span className="badge">
            SERVICE SCOPE • LINGKUP LAYANAN
          </span>

          <h2 className="mt-4">
            Layanan Konstruksi dan
            <span className="block">
              Engineering Terintegrasi
            </span>
          </h2>

          <p className="mt-5">
            PT Bhaskara Buana Mulya menyediakan layanan
            konstruksi, engineering, dan pengadaan kebutuhan
            industri untuk mendukung proyek serta operasional
            fasilitas komersial dan industri.
          </p>

          <p className="mt-3 max-w-xl text-sm text-gray-500">
            Setiap pekerjaan dilaksanakan berdasarkan lingkup
            kontrak, spesifikasi teknis, kebutuhan lapangan,
            serta koordinasi antarbidang pekerjaan.
          </p>
        </div>

        {/* SERVICES GRID */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.number}
              className="card group p-8 transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold tracking-widest text-gray-400">
                  {service.number}
                </span>

                <span className="h-px w-10 bg-gray-300 transition-all duration-300 group-hover:w-16" />
              </div>

              <h3 className="mt-8 text-lg font-semibold leading-snug text-gray-900">
                {service.title}
              </h3>

              <p className="mt-2 text-xs font-medium tracking-wide text-gray-500">
                {service.subtitle}
              </p>

              <p className="mt-5 text-sm leading-7 text-gray-600">
                {service.desc}
              </p>

              <div className="mt-8 border-t border-gray-200 pt-4">
                <p className="text-xs tracking-wide text-gray-500">
                  PROJECT SUPPORT
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Technical Coordination • Project Execution
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* DELIVERY APPROACH */}
        <div className="mt-20 max-w-3xl border-t border-gray-200 pt-10">
          <p className="text-sm leading-7 text-gray-600">
            Pelaksanaan proyek didukung koordinasi teknis,
            pengawasan pekerjaan, pengendalian progres, serta
            penerapan prosedur keselamatan dan kualitas sesuai
            lingkup pekerjaan dan ketentuan masing-masing proyek.
          </p>
        </div>
      </div>
    </section>
  );
}
