
const points = [
  {
    number: "01",
    title: "Engineering-Led Execution",
    subtitle: "Persiapan Teknis & Metode Kerja",
    desc: "Peninjauan gambar kerja, spesifikasi teknis, dan urutan pekerjaan dilakukan sejak tahap persiapan untuk membantu mengurangi kendala dan perubahan di lapangan.",
  },
  {
    number: "02",
    title: "Integrated Project Management",
    subtitle: "Koordinasi Pelaksanaan Proyek",
    desc: "Tenaga kerja, subkontraktor, material, dan jadwal pekerjaan dikoordinasikan dalam satu alur pelaksanaan sesuai lingkup dan kebutuhan proyek.",
  },
  {
    number: "03",
    title: "Safety & Quality Control",
    subtitle: "Pengawasan Mutu & Keselamatan",
    desc: "Pengawasan pekerjaan, pemeriksaan mutu secara bertahap, serta penerapan prosedur keselamatan mengikuti persyaratan dan kondisi area proyek.",
  },
  {
    number: "04",
    title: "Cost & Schedule Management",
    subtitle: "Pengendalian Biaya & Waktu",
    desc: "Progres pekerjaan, kebutuhan material, dan perubahan lingkup dipantau agar pelaksanaan tetap mengacu pada anggaran dan jadwal yang disepakati.",
  },
] as const;

export default function WhyBBM() {
  return (
    <section
      id="why-bhaskara"
      aria-labelledby="why-bhaskara-heading"
      className="relative overflow-hidden border-t border-slate-200 bg-[#F8FAFC] text-[#101C2B]"
    >
      <div className="container-bbm relative py-24 sm:py-28 lg:py-32">

        {/* INTRO */}
        <div className="grid gap-10 border-b border-slate-200 pb-12 lg:grid-cols-12 lg:items-end lg:gap-14 lg:pb-16">

          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1F7A5C]">
              <span className="h-[1.5px] w-8 bg-[#1F7A5C]" />
              Why Bhaskara
            </p>

            <h2
              id="why-bhaskara-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-[1.16] tracking-[-0.035em] text-[#101C2B] sm:text-4xl lg:text-[3.25rem]"
            >
              Pendekatan Terintegrasi
              <span className="mt-1 block text-slate-500">
                dalam Pelaksanaan Proyek.
              </span>
            </h2>
          </div>

          <div className="border-l border-[#1F7A5C]/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="text-sm leading-7 text-slate-600 sm:text-[15px]">
              Setiap proyek membutuhkan perencanaan dan koordinasi
              yang tepat. BBM mengintegrasikan persiapan teknis,
              pengadaan, tenaga kerja, dan pelaksanaan lapangan
              sesuai lingkup pekerjaan yang disepakati.
            </p>
          </div>
        </div>

        {/* FOUR PROJECT DELIVERY PRINCIPLES */}
        <div className="mt-14 grid border-l border-t border-slate-200 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">

          {points.map((p) => (
            <article
              key={p.number}
              className="group relative flex min-h-[310px] flex-col justify-between border-b border-r border-slate-200 bg-transparent p-6 transition-colors duration-300 hover:bg-white sm:p-7 lg:min-h-[340px] lg:p-8"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[13px] font-semibold tracking-[0.16em] text-[#1F7A5C]">
                    {p.number}
                  </span>

                  <span
                    aria-hidden="true"
                    className="h-7 w-7 border border-slate-200 transition-all duration-300 group-hover:border-[#1F7A5C] group-hover:bg-[#1F7A5C]"
                  />
                </div>

                <h3 className="mt-9 text-xl font-semibold leading-snug tracking-[-0.025em] text-[#101C2B]">
                  {p.title}
                </h3>

                <p className="mt-3 text-xs font-semibold tracking-wide text-[#1F7A5C]">
                  {p.subtitle}
                </p>

                <p className="mt-5 text-sm leading-7 text-slate-600">
                  {p.desc}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  Project Principle
                </span>

                <span className="text-sm text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#1F7A5C]">
                  →
                </span>
              </div>
            </article>
          ))}

        </div>

        {/* CLOSING STATEMENT */}
        <div className="mt-12 grid gap-5 border-t border-slate-200 pt-8 sm:grid-cols-[200px_1fr] sm:gap-10">

          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F7A5C]">
            Project Delivery
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Pendekatan ini menjadi acuan dalam mengelola pekerjaan,
            mulai dari persiapan hingga penyelesaian proyek, dengan
            tetap memperhatikan spesifikasi, jadwal, dan persyaratan
            yang telah disepakati.
          </p>

        </div>

      </div>
    </section>
  );
}
