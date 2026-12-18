
const services = [
  {
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    desc: "Pelaksanaan proyek secara terintegrasi mulai dari perencanaan pekerjaan, koordinasi tenaga kerja dan material, pengendalian lapangan, hingga penyelesaian dan serah terima proyek.",
    core: true,
  },
  {
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    desc: "Pekerjaan instalasi mekanikal, elektrikal, dan plumbing untuk mendukung kebutuhan utilitas, operasional, serta infrastruktur bangunan dan fasilitas industri.",
    core: true,
  },
  {
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pekerjaan konstruksi sipil dan struktur yang mencakup pondasi, beton, struktur baja, serta pekerjaan pendukung bangunan dan fasilitas industri.",
    core: true,
  },
  {
    title: "Interior Fit-Out",
    subtitle: "Pekerjaan Interior",
    desc: "Pekerjaan interior dan fit-out untuk fasilitas komersial maupun industri, termasuk partisi, plafon, finishing, serta koordinasi instalasi MEP.",
    core: false,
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
            <span className="block">Engineering Terintegrasi</span>
          </h2>

          <p className="mt-5">
            BBM menyediakan layanan konstruksi dan engineering
            untuk mendukung pelaksanaan proyek industri dan
            komersial, mulai dari koordinasi teknis hingga
            penyelesaian pekerjaan di lapangan.
          </p>

          <p className="mt-3 text-sm text-gray-500 max-w-xl">
            Setiap pekerjaan dilaksanakan berdasarkan lingkup
            proyek, spesifikasi teknis, kebutuhan lapangan,
            serta koordinasi antarbidang pekerjaan.
          </p>
        </div>

        {/* SERVICES GRID */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div
              key={s.title}
              className={`card p-8 transition ${
                s.core ? "border-gray-300 shadow-sm" : ""
              }`}
            >
              <span className="badge mb-3 block">
                {s.core ? "CORE SERVICE" : "SERVICE"}
              </span>

              <h3 className="mt-2 text-lg text-gray-900">
                {s.title}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {s.subtitle}
              </p>

              <p className="mt-4 text-sm leading-relaxed">
                {s.desc}
              </p>

              <p className="mt-6 text-xs text-gray-500">
                Engineering Coordination • Project Execution
              </p>
            </div>
          ))}
        </div>

        {/* DELIVERY APPROACH */}
        <div className="mt-20 max-w-3xl border-t border-gray-200 pt-10">
          <p className="text-sm text-gray-500">
            Pelaksanaan proyek didukung koordinasi teknis,
            pengawasan pekerjaan, pengendalian progres, serta
            penerapan prosedur keselamatan dan kualitas sesuai
            kebutuhan dan ketentuan masing-masing proyek.
          </p>
        </div>
      </div>
    </section>
  );
}
