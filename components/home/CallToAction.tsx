
import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="bg-gray-900 text-white">
      <div className="container-bbm py-20 md:py-28">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">

          {/* COPY */}
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">
              LET'S WORK TOGETHER
            </p>

            <h2 className="mt-4 leading-tight text-white">
              Punya Proyek Konstruksi
              <span className="block text-gray-300">
                atau Kebutuhan Engineering?
              </span>
            </h2>

            <p className="mt-6 leading-relaxed text-gray-300">
              Diskusikan kebutuhan proyek Anda bersama PT Bhaskara
              Buana Mulya. Kami siap membahas lingkup pekerjaan,
              kebutuhan teknis, pengadaan material, serta rencana
              pelaksanaan proyek industri maupun komersial.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-400">
              Mulai dari tahap perencanaan hingga koordinasi
              pelaksanaan, kami mengutamakan komunikasi yang jelas
              untuk memahami kebutuhan dan tujuan setiap proyek.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center
                         rounded-xl bg-white px-8 py-4
                         text-sm font-semibold text-gray-900
                         transition-all duration-200
                         hover:-translate-y-0.5 hover:bg-gray-100
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-white focus-visible:ring-offset-2
                         focus-visible:ring-offset-gray-900"
            >
              Konsultasikan Proyek Anda →
            </Link>

            <div className="max-w-xs text-left text-xs leading-relaxed text-gray-400 lg:text-right">
              Hubungi tim PT Bhaskara Buana Mulya untuk membahas
              kebutuhan proyek dan peluang kerja sama.
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
