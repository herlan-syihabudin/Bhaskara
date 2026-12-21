import Link from "next/link";

export default function CallToAction() {
  return (
    <section
      id="call-to-action"
      aria-labelledby="cta-heading"
      className="relative overflow-hidden border-t border-slate-800 bg-[#0B1320] text-white"
    >
      {/* SUBTLE DRAFTING GRID + TOP ACCENT */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
      />

      <div className="container-bbm relative z-10 py-20 md:py-28">
        <div className="flex flex-col gap-10 border border-white/10 bg-slate-950/60 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          {/* COPY */}
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400">
              <span aria-hidden="true" className="h-[1.5px] w-7 bg-emerald-400" />
              LET&apos;S DISCUSS YOUR PROJECT
            </p>

            <h2
              id="cta-heading"
              className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl"
            >
              Rencanakan Proyek Konstruksi &amp; Engineering
              <span className="mt-1 block text-slate-300">
                Bersama Tim Teknis Kami.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-[15px]">
              Sampaikan lingkup pekerjaan, BOQ, atau kebutuhan pengadaan
              industri untuk pembahasan teknis, jadwal pelaksanaan, dan
              skema kerja sama.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <Link
              href="/contact"
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-none border border-white bg-white px-8 py-4 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <span>Konsultasikan Proyek</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>

            <div className="border-l-2 border-emerald-500 pl-4 text-left font-mono text-[11px] leading-relaxed text-slate-400 lg:border-l-0 lg:border-r-2 lg:pr-4 lg:text-right">
              Evaluasi lingkup · Klarifikasi tender · Dukungan supply
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
