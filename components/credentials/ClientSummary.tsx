
import Link from "next/link";

export default function ClientSummary() {
  return (
    <section className="border-b border-gray-200 bg-white">
      <div className="container-bbm py-20 md:py-24">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            PROJECT EXPERIENCE
          </span>

          <h2 className="mt-4">
            Pengalaman dan Kapabilitas
            <span className="block">
              Pelaksanaan Proyek
            </span>
          </h2>

          <p className="mt-5 max-w-2xl leading-relaxed text-gray-600">
            PT Bhaskara Buana Mulya melaksanakan pekerjaan sebagai
            General Contractor untuk kebutuhan konstruksi industri
            dan komersial. Dengan pendekatan pengelolaan proyek
            terintegrasi, kami mengoordinasikan pekerjaan sipil,
            struktur, mekanikal, elektrikal, plumbing, dan interior
            sesuai lingkup serta kebutuhan setiap proyek.
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-500">
            Berbasis di Bekasi sejak 2016, BBM juga mendukung
            kebutuhan proyek melalui koordinasi pengadaan material
            dan peralatan industri.
          </p>
        </div>

        {/* CAPABILITY GRID */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">

          <div className="card p-7">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Business Position
            </p>

            <p className="mt-3 text-xl font-semibold text-gray-900">
              Main Contractor
            </p>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Pengelolaan dan koordinasi pelaksanaan proyek
              berdasarkan ruang lingkup pekerjaan yang disepakati.
            </p>
          </div>

          <div className="card p-7">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Construction
            </p>

            <p className="mt-3 text-xl font-semibold text-gray-900">
              Civil & Structural
            </p>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Pekerjaan konstruksi sipil, fondasi, struktur baja,
              beton, dan pekerjaan pendukung bangunan.
            </p>
          </div>

          <div className="card p-7">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Engineering
            </p>

            <p className="mt-3 text-xl font-semibold text-gray-900">
              MEP Works
            </p>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Pekerjaan mekanikal, elektrikal, plumbing,
              instalasi, dan koordinasi teknis proyek.
            </p>
          </div>

          <div className="card p-7">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Project Support
            </p>

            <p className="mt-3 text-xl font-semibold text-gray-900">
              Industrial Supply
            </p>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Dukungan pengadaan material dan peralatan
              untuk kebutuhan pelaksanaan proyek.
            </p>
          </div>

        </div>

        {/* PROJECT COVERAGE */}
        <div className="mt-14 max-w-3xl">
          <p className="text-sm leading-relaxed text-gray-600">
            Dengan basis operasional di Bekasi, BBM mendukung
            kebutuhan pekerjaan proyek di kawasan industri
            dan komersial, termasuk Bekasi, Cikarang, Karawang,
            Jakarta, serta wilayah lainnya sesuai kebutuhan proyek.
          </p>
        </div>

        {/* CLIENT APPROACH */}
        <div className="mt-10 max-w-3xl">
          <p className="text-sm font-medium text-gray-800">
            Pendekatan kerja sama
          </p>

          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-gray-600">
            <li>Koordinasi kebutuhan teknis dan lingkup pekerjaan.</li>
            <li>Perencanaan pelaksanaan dan kebutuhan sumber daya.</li>
            <li>Koordinasi pengadaan material dan tenaga kerja.</li>
            <li>Pengawasan progres hingga penyelesaian pekerjaan.</li>
          </ul>
        </div>

        {/* CREDENTIALS CTA */}
        <div className="mt-10">
          <Link
            href="/credentials"
            className="inline-flex items-center gap-2 border-b
                       border-gray-900 text-sm font-medium text-gray-900
                       transition hover:opacity-70"
          >
            Lihat Profil dan Dokumen Perusahaan
            <span aria-hidden="true">→</span>
          </Link>

          <p className="mt-2 max-w-md text-xs leading-relaxed text-gray-500">
            Informasi perusahaan dan dokumen pendukung dapat
            disampaikan untuk kebutuhan evaluasi vendor,
            prakualifikasi, dan proses tender.
          </p>
        </div>

      </div>
    </section>
  );
}
