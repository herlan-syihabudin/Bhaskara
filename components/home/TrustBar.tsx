
const stats = [
  {
    k: "Health, Safety & Environment",
    subtitle: "Keselamatan dan Lingkungan Kerja",
    v: "Memperhatikan aspek keselamatan kerja dan kondisi lingkungan proyek melalui pengawasan aktivitas lapangan serta penerapan prosedur keselamatan sesuai kebutuhan dan persyaratan proyek.",
  },
  {
    k: "Quality Management",
    subtitle: "Pengendalian Mutu Pekerjaan",
    v: "Menjaga kualitas hasil pekerjaan melalui pemeriksaan pelaksanaan, kesesuaian material, pengawasan teknis, dan evaluasi hasil pekerjaan berdasarkan spesifikasi proyek.",
  },
  {
    k: "Project Schedule Control",
    subtitle: "Pengendalian Jadwal Proyek",
    v: "Mengatur tahapan pekerjaan, kebutuhan tenaga kerja, material, serta koordinasi lapangan untuk membantu menjaga progres sesuai jadwal yang telah disepakati.",
  },
  {
    k: "Engineering & Coordination",
    subtitle: "Engineering dan Koordinasi Teknis",
    v: "Mengintegrasikan kebutuhan teknis, gambar kerja, material, dan berbagai disiplin pekerjaan untuk mendukung pelaksanaan proyek yang terkoordinasi.",
  },
];

export default function TrustBar() {
  return (
    <section className="bg-white">
      <div className="container-bbm pb-20 md:pb-24">

        {/* INTRO */}
        <div className="mb-10 max-w-2xl md:mb-12">
          <p className="text-xs uppercase tracking-[0.35em] text-gray-400">
            PROJECT DELIVERY APPROACH
          </p>

          <h3 className="mt-4 text-lg font-medium text-gray-900">
            Pendekatan Pelaksanaan dan Pengelolaan Proyek
          </h3>

          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Sebagai General Contractor, PT Bhaskara Buana Mulya
            mengintegrasikan perencanaan teknis, pengadaan material,
            koordinasi tenaga kerja, dan pengawasan pelaksanaan
            untuk mendukung penyelesaian proyek secara terstruktur.
          </p>
        </div>

        {/* TRUST GRID */}
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 md:p-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.k}
                className="rounded-xl bg-white p-6 transition-all duration-200
                           hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-800">
                  {s.k}
                </div>

                <div className="mt-2 text-xs text-gray-500">
                  {s.subtitle}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-gray-600">
                  {s.v}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* DELIVERY ANCHOR */}
        <div className="mt-10 max-w-3xl border-t border-gray-200 pt-8 md:mt-12">
          <p className="text-sm leading-relaxed text-gray-500">
            Pendekatan ini diterapkan dengan menyesuaikan ruang lingkup,
            karakteristik, dan persyaratan setiap proyek, mulai dari
            perencanaan dan pengadaan hingga pelaksanaan pekerjaan
            serta proses penyelesaian dan serah terima.
          </p>
        </div>

      </div>
    </section>
  );
}
