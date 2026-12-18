
const points = [
  {
    title: "Engineering-Led Execution",
    subtitle: "Pelaksanaan Berbasis Engineering",
    desc: "Setiap proyek didukung perencanaan teknis, koordinasi gambar kerja, spesifikasi, dan metode pelaksanaan. Pendekatan ini membantu memastikan pekerjaan berjalan sesuai kebutuhan teknis dan kondisi lapangan.",
  },
  {
    title: "Integrated Project Management",
    subtitle: "Pengelolaan Proyek Terintegrasi",
    desc: "Sebagai main contractor, kami mengoordinasikan berbagai disiplin pekerjaan, tenaga kerja, material, subkontraktor, serta aktivitas lapangan berdasarkan ruang lingkup dan kebutuhan proyek.",
  },
  {
    title: "Safety & Quality Control",
    subtitle: "Keselamatan dan Pengendalian Mutu",
    desc: "Aspek Health, Safety & Environment (HSE) dan Quality Control menjadi bagian dari pelaksanaan pekerjaan melalui pengawasan lapangan, pemeriksaan pekerjaan, dan penerapan prosedur keselamatan sesuai persyaratan proyek.",
  },
  {
    title: "Cost & Schedule Management",
    subtitle: "Pengendalian Biaya dan Waktu",
    desc: "Perencanaan pekerjaan, pengaturan urutan pelaksanaan, pengendalian kebutuhan material, serta pemantauan progres digunakan untuk membantu menjaga kesesuaian pekerjaan terhadap anggaran dan jadwal yang disepakati.",
  },
];

export default function WhyBBM() {
  return (
    <section className="border-y border-gray-200 bg-gray-50">
      <div className="container-bbm py-20 sm:py-24 lg:py-28">

        {/* ================= HEADER ================= */}

        <div className="max-w-3xl">
          <span className="badge">
            MENGAPA BBM • WHY BBM
          </span>

          <h2 className="mt-4">
            Pengelolaan Proyek Terintegrasi
            <span className="block">
              dengan Pendekatan Engineering
            </span>
          </h2>

          <p className="mt-5 leading-relaxed">
            Pelaksanaan proyek membutuhkan koordinasi yang baik
            antara perencanaan teknis, pengadaan material, tenaga
            kerja, dan pekerjaan lapangan. PT Bhaskara Buana Mulya
            mengintegrasikan aspek-aspek tersebut dalam pengelolaan
            proyek konstruksi dan engineering.
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-500">
            Dengan koordinasi lintas disiplin, kami mendukung
            kebutuhan proyek industri dan komersial mulai dari
            persiapan pekerjaan hingga penyelesaian dan serah terima.
          </p>
        </div>

        {/* ================= DIFFERENTIATION GRID ================= */}

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {points.map((p) => (
            <div
              key={p.title}
              className="card h-full p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-lg leading-snug text-gray-900">
                {p.title}
              </h3>

              <p className="mt-2 text-xs font-medium text-[#2F6F55]">
                {p.subtitle}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-gray-700">
                {p.desc}
              </p>
            </div>
          ))}

        </div>

        {/* ================= STRATEGIC CLOSING ================= */}

        <div className="mt-16 max-w-3xl border-t border-gray-200 pt-8">
          <p className="text-sm leading-relaxed text-gray-500">
            Melalui koordinasi engineering, pengelolaan sumber daya,
            pengawasan pekerjaan, dan pengendalian proyek, kami
            berupaya memastikan setiap tahapan pelaksanaan berjalan
            sesuai ruang lingkup, spesifikasi, standar mutu, dan
            persyaratan yang telah disepakati bersama klien.
          </p>
        </div>

      </div>
    </section>
  );
}
