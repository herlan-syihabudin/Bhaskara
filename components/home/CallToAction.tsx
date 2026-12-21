import Link from "next/link";

export default function CallToAction() {
  return (
    <section
      id="call-to-action"
      aria-labelledby="cta-heading"
      className="relative overflow-hidden border-t border-slate-200 bg-[#F8FAFC] text-[#101C2B]"
    >
      {/* SUBTLE LIGHT DRAFTING GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a06_1px,transparent_1px),linear-gradient(to_bottom,#0f172a06_1px,transparent_1px)] bg-[size:64px_64px]"
      />

      <div className="container-bbm relative z-10 py-20 md:py-28">
        {/* DARK MONOLITH CARD */}
        <div className="relative flex flex-col gap-10 overflow-hidden border border-slate-800 bg-[#0B1320] p-7 text-white shadow-[0_24px_70px_-30px_rgba(11,19,32,0.45)] sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          {/* CAD GRID + TOP EMERALD BEAM */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
          />

          {/* CORNER REGISTRATION MARKS */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-5 h-3.5 w-3.5 border-r border-t border-emerald-400/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-5 h-3.5 w-3.5 border-b border-l border-white/20"
          />

          {/* COPY */}
          <div className="relative z-10 max-w-2xl">
            <p className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400">
              <span
                aria-hidden="true"
                className="h-[1.5px] w-7 bg-emerald-400"
              />
              Let&apos;s Discuss Your Project
            </p>

            <h2
              id="cta-heading"
              className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl"
            >
              Mari Diskusikan Kebutuhan Proyek Anda.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-[15px]">
              Punya gambar tender, BOQ, atau rencana perluasan fasilitas?
              Kirim lingkupnya ke tim kami untuk klarifikasi teknis dan jadwal.
            </p>
          </div>

          {/* CTA */}
          <div className="relative z-10 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <Link
              href="/contact"
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-none border border-white bg-white px-8 py-4 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1320]"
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
              General Contracting · MEP · Industrial Supply
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
