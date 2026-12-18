const stats = [
  {
    number: "01",
    k: "Health, Safety & Environment",
    subtitle: "Keselamatan dan Lingkungan Kerja",
    v: "Memperhatikan aspek keselamatan kerja dan kondisi lingkungan proyek melalui pengawasan aktivitas lapangan serta penerapan prosedur keselamatan sesuai kebutuhan dan persyaratan proyek.",
  },
  {
    number: "02",
    k: "Quality Management",
    subtitle: "Pengendalian Mutu Pekerjaan",
    v: "Menjaga kualitas hasil pekerjaan melalui pemeriksaan pelaksanaan, kesesuaian material, pengawasan teknis, dan evaluasi hasil pekerjaan berdasarkan spesifikasi proyek.",
  },
  {
    number: "03",
    k: "Project Schedule Control",
    subtitle: "Pengendalian Jadwal Proyek",
    v: "Mengatur tahapan pekerjaan, kebutuhan tenaga kerja, material, serta koordinasi lapangan untuk membantu menjaga progres sesuai jadwal yang telah disepakati.",
  },
  {
    number: "04",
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
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
            PROJECT DELIVERY APPROACH
          </p>

          <h3 className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-slate-900 md:text-3xl">
            Pendekatan Pelaksanaan dan Pengelolaan Proyek
          </h3>

          <p className="mt-4 text-sm leading-7 text-slate-600">
            Sebagai General Contractor, PT Bhaskara Buana Mulya
            mengintegrasikan perencanaan teknis, pengadaan material,
            koordinasi tenaga kerja, dan pengawasan pelaksanaan
            untuk mendukung penyelesaian proyek secara terstruktur.
          </p>
        </div>

        {/* DELIVERY FRAMEWORK */}
        <div className="rounded-none border border-slate-300 bg-slate-50 p-5 md:p-8">
          <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.number} className="relative">
                <div className="mb-5 flex items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-emerald-600">
                    {s.number}
                  </span>
                  <span className="h-px flex-1 bg-slate-300" />
                </div>

                <h4 className="text-base font-semibold leading-snug text-slate-900">
                  {s.k}
                </h4>

                <p className="mt-2 text-xs font-medium text-slate-600">
                  {s.subtitle}
                </p>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {s.v}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* DELIVERY ANCHOR */}
        <div className="mt-10 max-w-3xl border-t border-slate-300 pt-8 md:mt-12">
          <p className="text-sm leading-7 text-slate-600">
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
