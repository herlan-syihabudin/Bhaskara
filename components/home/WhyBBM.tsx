
const points = [
  {
    number: "01",
    title: "Engineering-Led Execution",
    subtitle: "Persiapan Teknis & Metode Kerja",
    desc: "Gambar kerja, spesifikasi teknis, dan urutan pekerjaan ditinjau sejak tahap persiapan. Langkah ini membantu mengantisipasi kendala sebelum pekerjaan dimulai di lapangan.",
  },
  {
    number: "02",
    title: "Integrated Project Management",
    subtitle: "Koordinasi Pelaksanaan Proyek",
    desc: "Tenaga kerja, subkontraktor, material, dan jadwal dikoordinasikan dalam satu alur pelaksanaan agar setiap bagian pekerjaan berjalan sesuai lingkup yang disepakati.",
  },
  {
    number: "03",
    title: "Safety & Quality Control",
    subtitle: "Pengawasan Mutu & Keselamatan",
    desc: "Pekerjaan diperiksa secara bertahap untuk memastikan kesesuaian terhadap spesifikasi. Prosedur keselamatan diterapkan dengan mempertimbangkan persyaratan dan kondisi area proyek.",
  },
  {
    number: "04",
    title: "Cost & Schedule Management",
    subtitle: "Pengendalian Biaya & Waktu",
    desc: "Progres, kebutuhan material, dan perubahan lingkup dipantau sepanjang pelaksanaan untuk menjaga pekerjaan tetap mengacu pada anggaran dan jadwal yang disepakati.",
  },
] as const;

export default function WhyBBM() {
  return (
    <section
      id="why-bhaskara"
      aria-labelledby="why-bhaskara-heading"
      className="relative overflow-hidden border-t border-slate-200 bg-[#F8FAFC] text-[#101C2B]"
    >
      <div className="container-bbm relative py-20 sm:py-24 lg:py-28">

        {/* INTRO */}
        <div className="grid gap-8 border-b border-slate-200 pb-12 lg:grid-cols-12 lg:items-end lg:gap-14 lg:pb-16">

          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#1F7A5C] sm:text-[11px]">
              <span className="h-px w-9 bg-[#1F7A5C]" />
              Why Bhaskara
            </p>

            <h2
              id="why-bhaskara-heading"
              className="mt-6 max-w-3xl text-3xl font-medium leading-[1.13] tracking-[-0.045em] text-[#101C2B] sm:text-4xl lg:text-[3.4rem]"
            >
              Pelaksanaan Proyek yang Terencana,
              <span className="mt-1 block text-slate-500">
                Terkoordinasi, dan Terkendali.
              </span>
            </h2>
          </div>

          <div className="border-l border-[#1F7A5C]/40 pl-5 lg:col-span-5 lg:pl-7">
            <p className="max-w-lg text-sm leading-7 text-slate-600 sm:text-[15px]">
              BBM mengelola pekerjaan melalui peninjauan teknis,
              koordinasi tenaga kerja dan material, serta pengawasan
              pelaksanaan sesuai lingkup dan kebutuhan setiap proyek.
            </p>
          </div>
        </div>

        {/* PROJECT DELIVERY PRINCIPLES */}
        <div className="mt-12 grid border-l border-t border-slate-200 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">

          {points.map((p) => (
            <article
              key={p.number}
              className="group relative flex min-h-[320px] flex-col justify-between border-b border-r border-slate-200 bg-transparent p-6 transition-colors duration-300 hover:bg-white sm:p-7 lg:min-h-[350px] lg:p-7 xl:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-medium tracking-[0.14em] text-[#1F7A5C]">
                    {p.number}
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center border border-slate-200 text-slate-400 transition-colors duration-300 group-hover:border-[#1F7A5C] group-hover:text-[#1F7A5C]"
                  >
                    <span className="h-2 w-2 bg-current" />
                  </span>
                </div>

                <h3 className="mt-9 text-lg font-semibold leading-[1.3] tracking-[-0.03em] text-[#101C2B] xl:text-xl">
                  {p.title}
                </h3>

                <p className="mt-3 text-[11px] font-semibold uppercase leading-5 tracking-[0.09em] text-[#1F7A5C]">
                  {p.subtitle}
                </p>

                <p className="mt-5 text-[13px] leading-[1.85] text-slate-600 sm:text-sm">
                  {p.desc}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
                  Delivery Principle
                </span>

                <span
                  aria-hidden="true"
                  className="h-px w-7 bg-slate-300 transition-all duration-300 group-hover:w-11 group-hover:bg-[#1F7A5C]"
                />
              </div>
            </article>
          ))}

        </div>

        {/* SECTION FOOTNOTE */}
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-slate-500">
            Dari persiapan teknis hingga penyelesaian pekerjaan.
          </p>

          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
            Planning / Coordination / Control
          </span>
        </div>

      </div>
    </section>
  );
}
