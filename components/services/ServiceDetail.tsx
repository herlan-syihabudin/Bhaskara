
const details = [
  {
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    desc: "Pengelolaan dan pelaksanaan proyek secara terintegrasi, mulai dari perencanaan pekerjaan, koordinasi sumber daya, pengendalian lapangan, hingga penyelesaian dan serah terima proyek.",
    points: [
      "Project planning, scheduling, dan pengendalian pelaksanaan",
      "Koordinasi procurement material, peralatan, dan subcontractor",
      "Site supervision dan koordinasi tenaga kerja",
      "Pengendalian kualitas, progres, dan dokumentasi proyek",
    ],
  },
  {
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    desc: "Pekerjaan mekanikal, elektrikal, dan plumbing untuk mendukung kebutuhan utilitas dan operasional bangunan maupun fasilitas industri.",
    points: [
      "Electrical installation dan power distribution",
      "Mechanical equipment dan HVAC systems",
      "Plumbing, water supply, dan drainage systems",
      "Testing, commissioning, dan as-built documentation sesuai lingkup pekerjaan",
    ],
  },
  {
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pelaksanaan pekerjaan sipil dan struktur untuk bangunan, fasilitas industri, serta infrastruktur pendukung berdasarkan spesifikasi dan kebutuhan proyek.",
    points: [
      "Pekerjaan pondasi dan struktur beton",
      "Structural steel fabrication dan erection",
      "Industrial flooring dan pekerjaan infrastruktur",
      "Koordinasi pekerjaan berdasarkan gambar dan spesifikasi teknis",
    ],
  },
  {
    title: "Interior Fit-Out",
    subtitle: "Pekerjaan Interior",
    desc: "Pekerjaan interior untuk fasilitas perkantoran dan komersial, dengan memperhatikan fungsi ruang, pemilihan material, serta koordinasi instalasi pendukung.",
    points: [
      "Office dan commercial interior works",
      "Partition, ceiling, dan finishing works",
      "Koordinasi instalasi elektrikal dan MEP",
      "Material installation, finishing, dan project handover",
    ],
  },
];

export default function ServiceDetail() {
  return (
    <section className="bg-gray-50 border-t border-gray-200">
      <div className="container-bbm py-28">
        {/* SECTION HEADER */}
        <div className="max-w-2xl mb-24">
          <span className="badge">
            DELIVERY APPROACH • METODE PELAKSANAAN
          </span>

          <h2 className="mt-4">
            Lingkup Pekerjaan dan
            <span className="block">Pelaksanaan Proyek</span>
          </h2>

          <p className="mt-5">
            Setiap layanan dilaksanakan berdasarkan lingkup
            pekerjaan, spesifikasi teknis, serta kebutuhan
            proyek. BBM mengintegrasikan koordinasi engineering,
            pengadaan, pengawasan, dan pelaksanaan pekerjaan
            untuk mendukung penyelesaian proyek.
          </p>

          <p className="mt-3 text-sm text-gray-500 max-w-xl">
            Project execution disesuaikan dengan karakteristik
            pekerjaan, kondisi lapangan, dan persyaratan
            masing-masing proyek.
          </p>
        </div>

        {/* DETAIL BLOCKS */}
        <div className="space-y-20">
          {details.map((d) => (
            <div
              key={d.title}
              className="card p-10 grid gap-10 lg:grid-cols-2"
            >
              {/* LEFT */}
              <div>
                <h3 className="text-2xl text-gray-900">
                  {d.title}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {d.subtitle}
                </p>

                <p className="mt-4 max-w-xl">
                  {d.desc}
                </p>

                <p className="mt-4 text-sm text-gray-500 max-w-xl">
                  Pelaksanaan pekerjaan mengikuti gambar,
                  spesifikasi, metode kerja, dan koordinasi
                  teknis sesuai lingkup kontrak proyek.
                </p>
              </div>

              {/* RIGHT */}
              <ul className="grid gap-4 text-sm">
                {d.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 block w-1.5 h-1.5 shrink-0 rounded-full bg-gray-900" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CLOSING */}
        <div className="mt-24 max-w-3xl border-t border-gray-200 pt-10">
          <p className="text-sm text-gray-500">
            Sebagai General Contractor, BBM mengutamakan
            koordinasi antarbidang pekerjaan, pengendalian
            pelaksanaan, serta komunikasi proyek untuk mendukung
            pekerjaan yang terarah dari tahap persiapan hingga
            penyelesaian.
          </p>
        </div>
      </div>
    </section>
  );
}
