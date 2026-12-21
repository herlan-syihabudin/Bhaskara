import Link from "next/link";

export type ServiceItem = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly subtitle?: string;
  readonly description: string;
};

type ServiceListProps = {
  items: readonly ServiceItem[];
};

export default function ServiceList({ items }: ServiceListProps) {
  return (
    <section className="bg-white">
      <div className="container-bbm py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-emerald-600" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                Service Scope
              </span>
            </div>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0B1320] sm:text-4xl">
              Lingkup Pekerjaan yang Kami Tangani
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-slate-600">
            Disusun berdasarkan kebutuhan teknis, akses lokasi, dan pembagian
            tanggung jawab di lapangan.
          </p>
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="group flex scroll-mt-24 flex-col justify-between border-t border-slate-200 pt-6 transition-colors duration-300 hover:border-emerald-600"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-widest text-emerald-700">
                    {service.code}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-10 bg-slate-200 transition-all duration-300 group-hover:w-16 group-hover:bg-emerald-600"
                  />
                </div>

                <h3 className="mt-6 text-xl font-semibold leading-snug text-[#0B1320]">
                  {service.name}
                </h3>

                {service.subtitle && (
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {service.subtitle}
                  </p>
                )}

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {service.description}
                </p>
              </div>

              <div className="mt-7 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1320] transition-colors group-hover:text-emerald-700"
                >
                  <span>Tanyakan Lingkup</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 max-w-3xl border-t border-slate-200 pt-7">
          <p className="text-sm leading-7 text-slate-500">
            Batas tanggung jawab, jadwal, dan metode kerja final mengikuti
            gambar tender, BOQ, serta berita acara klarifikasi.
          </p>
        </div>
      </div>
    </section>
  );
}
