
import Link from "next/link";

const credentials = [
  {
    label: "Established",
    value: "2016",
    description: "Berpengalaman sejak 2016 dalam bidang konstruksi dan engineering.",
  },
  {
    label: "Head Office",
    value: "Bekasi",
    description: "Berbasis di Bekasi, Jawa Barat, Indonesia.",
  },
  {
    label: "Business Focus",
    value: "Industrial & Commercial",
    description: "Berfokus pada kebutuhan proyek industri dan fasilitas komersial.",
  },
];

export default function ClientSummary() {
  return (
    <section className="border-y border-gray-200 bg-gray-50">
      <div className="container-bbm py-16 md:py-20">

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

          {/* INTRODUCTION */}
          <div className="lg:col-span-7">
            <span className="badge">
              COMPANY PROFILE
            </span>

            <h2 className="mt-4 max-w-2xl">
              Mengenal PT Bhaskara
              <span className="block">
                Buana Mulya
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-600">
              PT Bhaskara Buana Mulya merupakan perusahaan
              General Contractor & Engineering yang berbasis
              di Bekasi. Sejak 2016, kami berfokus mendukung
              kebutuhan pelaksanaan proyek konstruksi
              industri dan komersial melalui koordinasi
              pekerjaan yang terintegrasi.
            </p>

            <div className="mt-7 flex flex-wrap gap-5">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border-b border-gray-900
                           pb-1 text-sm font-medium text-gray-900 transition
                           hover:opacity-60"
              >
                Tentang Perusahaan
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/credentials"
                className="inline-flex items-center gap-2 border-b border-gray-300
                           pb-1 text-sm font-medium text-gray-600 transition
                           hover:border-gray-900 hover:text-gray-900"
              >
                Profil dan Dokumen Perusahaan
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* COMPANY FACTS */}
          <div className="lg:col-span-5">
            <div className="divide-y divide-gray-200 border-y border-gray-200">
              {credentials.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[120px_1fr] gap-4 py-5"
                >
                  <p className="pt-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                    {item.label}
                  </p>

                  <div>
                    <p className="text-lg font-semibold tracking-tight text-gray-900">
                      {item.value}
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-gray-500">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* BOTTOM NOTE */}
        <div className="mt-12 flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-gray-500">
            Informasi perusahaan dan dokumen pendukung tersedia
            untuk kebutuhan evaluasi vendor, prakualifikasi,
            dan proses tender.
          </p>

          <Link
            href="/credentials"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold
                       text-gray-900 transition hover:opacity-60"
          >
            Lihat Dokumen Perusahaan
            <span aria-hidden="true">→</span>
          </Link>
        </div>

      </div>
    </section>
  );
}
