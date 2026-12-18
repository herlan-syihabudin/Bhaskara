import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="bg-slate-950 text-white">
      <div className="container-bbm py-20 md:py-28">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">

          {/* COPY */}
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
              LET'S WORK TOGETHER
            </p>

            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              Punya Proyek Konstruksi
              <span className="block text-slate-300">
                atau Kebutuhan Engineering?
              </span>
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-300">
              Diskusikan kebutuhan proyek Anda bersama PT Bhaskara
              Buana Mulya. Kami siap membahas lingkup pekerjaan,
              kebutuhan teknis, pengadaan material, serta rencana
              pelaksanaan proyek industri maupun komersial.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
              Mulai dari tahap perencanaan hingga koordinasi
              pelaksanaan, kami mengutamakan komunikasi yang jelas
              untuk memahami kebutuhan dan tujuan setiap proyek.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-start gap-5 lg:items-end">
            <Link
              href="/contact"
              className="inline-flex min-h-14 items-center justify-center
                         rounded-none border border-white bg-white px-8 py-4
                         text-sm font-semibold text-slate-950
                         transition-all duration-200
                         hover:-translate-y-0.5 hover:bg-emerald-50
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-emerald-500 focus-visible:ring-offset-2
                         focus-visible:ring-offset-slate-950"
            >
              Konsultasikan Proyek Anda
              <span className="ml-3" aria-hidden="true">→</span>
            </Link>

            <div className="max-w-xs border-l-2 border-emerald-600 pl-4 text-left text-xs leading-relaxed text-slate-400 lg:border-l-0 lg:border-r-2 lg:pr-4 lg:text-right">
              Hubungi tim PT Bhaskara Buana Mulya untuk membahas
              kebutuhan proyek dan peluang kerja sama.
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
