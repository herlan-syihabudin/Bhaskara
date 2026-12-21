import Link from "next/link";

const QUICK_LINKS = [
  { href: "#general-contracting", label: "General Contracting" },
  { href: "#civil-structural-works", label: "Civil & Structural" },
  { href: "#electrical-mechanical-installation", label: "MEP & Utilities" },
  { href: "#interior-fit-out-renovation", label: "Interior & Renovation" },
  { href: "#industrial-supply-procurement", label: "Industrial Supply" },
] as const;

export default function ServicesHero() {
  return (
    <section
      data-hero-theme="dark"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#0B1320] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
      />

      <div className="container-bbm relative z-10 py-24 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Services &amp; Scope
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              Construction, Engineering
              <span className="block text-emerald-400">
                &amp; Industrial Supply
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
              Eksekusi kontraktor utama, sipil-struktur, instalasi MEP,
              interior, dan pengadaan material untuk fasilitas industri maupun
              komersial.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {QUICK_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-white/15 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
              Engagement Model
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Bisa diambil per paket pekerjaan atau satu kontrak terpadu,
              menyesuaikan gambar kerja, BOQ, dan jam operasi fasilitas.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400 transition hover:text-emerald-300"
            >
              <span>Kirim BOQ / Lingkup</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
