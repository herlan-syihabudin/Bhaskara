
type Service = {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string;
};

type ServiceListProps = {
  items: readonly Service[];
};

export default function ServiceList({ items }: ServiceListProps) {
  return (
    <section className="bg-white">
      <div className="container-bbm py-24">
        {/* HEADER */}
        <div className="max-w-2xl">
          <span className="badge">
            SERVICE SCOPE
          </span>

          <h2 className="mt-4">
            Lingkup Pekerjaan
            <span className="block">
              yang Kami Tangani
            </span>
          </h2>

          <p className="mt-5 text-base leading-8 text-gray-600">
            Kami menangani berbagai kebutuhan proyek konstruksi,
            instalasi, dan pengadaan material untuk fasilitas
            komersial maupun industri. Lingkup pekerjaan
            disesuaikan dengan kebutuhan dan spesifikasi setiap proyek.
          </p>
        </div>

        {/* SERVICES */}
        <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((service) => (
            <article
              key={service.id}
              className="group border-t border-gray-200 pt-6 transition-colors duration-300 hover:border-[#1F7A5C]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium tracking-widest text-gray-400">
                  {service.code}
                </span>

                <span className="h-px w-10 bg-gray-300 transition-all duration-300 group-hover:w-16 group-hover:bg-[#1F7A5C]" />
              </div>

              <h3 className="mt-7 text-xl font-semibold leading-snug text-gray-900">
                {service.name}
              </h3>

              <p className="mt-4 text-sm leading-7 text-gray-600">
                {service.description}
              </p>
            </article>
          ))}
        </div>

        {/* PROJECT SCOPE NOTE */}
        <div className="mt-20 max-w-3xl border-t border-gray-200 pt-8">
          <p className="text-sm leading-7 text-gray-500">
            Lingkup dan metode pelaksanaan setiap pekerjaan
            ditentukan berdasarkan kebutuhan proyek, spesifikasi
            teknis, kondisi lapangan, serta kesepakatan dengan klien.
          </p>
        </div>
      </div>
    </section>
  );
}
