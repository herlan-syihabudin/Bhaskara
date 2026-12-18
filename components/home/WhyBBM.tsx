const points = [
  {
    number: "01",
    title: "Engineering-Led Execution",
    subtitle: "Pelaksanaan Berbasis Engineering",
    desc: "Setiap proyek didukung perencanaan teknis, koordinasi gambar kerja, spesifikasi, dan metode pelaksanaan. Pendekatan ini membantu memastikan pekerjaan berjalan sesuai kebutuhan teknis dan kondisi lapangan.",
  },
  {
    number: "02",
    title: "Integrated Project Management",
    subtitle: "Pengelolaan Proyek Terintegrasi",
    desc: "Sebagai Main Contractor, kami mengoordinasikan berbagai disiplin pekerjaan, tenaga kerja, material, subkontraktor, serta aktivitas lapangan berdasarkan ruang lingkup dan kebutuhan proyek.",
  },
  {
    number: "03",
    title: "Safety & Quality Control",
    subtitle: "Keselamatan dan Pengendalian Mutu",
    desc: "Aspek Health, Safety & Environment (HSE) dan Quality Control menjadi bagian dari pelaksanaan pekerjaan melalui pengawasan lapangan, pemeriksaan pekerjaan, dan penerapan prosedur keselamatan sesuai persyaratan proyek.",
  },
  {
    number: "04",
    title: "Cost & Schedule Management",
    subtitle: "Pengendalian Biaya dan Waktu",
    desc: "Perencanaan pekerjaan, pengaturan urutan pelaksanaan, pengendalian kebutuhan material, serta pemantauan progres digunakan untuk membantu menjaga kesesuaian pekerjaan terhadap anggaran dan jadwal yang disepakati.",
  },
];

export default function WhyBBM() {
  return (
    <section className="border-y border-slate-300 bg-slate-50">
      <div className="container-bbm py-20 sm:py-24 lg:py-28">

        {/* INTRO */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
            WHY BHASKARA
          </p>

          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl md:text-4xl">
            Pengelolaan Proyek Terintegrasi
            <span className="block">
              dengan Pendekatan Engineering
            </span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-600">
            Pelaksanaan proyek membutuhkan koordinasi yang baik
            antara perencanaan teknis, pengadaan material, tenaga
            kerja, dan pekerjaan lapangan. PT Bhaskara Buana Mulya
            mengintegrasikan aspek-aspek tersebut dalam pengelolaan
            proyek konstruksi dan engineering.
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Dengan koordinasi lintas disiplin, kami mendukung
            kebutuhan proyek industri dan komersial mulai dari
            persiapan pekerjaan hingga penyelesaian dan serah terima.
          </p>
        </div>

        {/* DIFFERENTIATION GRID */}
        <div className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div key={p.number} className="border-t border-slate-300 pt-6">
              <div className="mb-6 flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums text-emerald-600">
                  {p.number}
                </span>
                <span className="h-px flex-1 bg-slate-300" />
              </div>

              <h3 className="text-base font-semibold leading-snug text-slate-900">
                {p.title}
              </h3>

              <p className="mt-2 text-xs font-medium text-slate-600">
                {p.subtitle}
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                {p.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CLOSING */}
        <div className="mt-16 max-w-3xl border-t border-slate-300 pt-8">
          <p className="text-sm leading-7 text-slate-600">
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
