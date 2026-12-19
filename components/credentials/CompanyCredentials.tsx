
import Link from "next/link";

const documentGroups = [
  {
    number: "01",
    title: "Legalitas Perusahaan",
    description:
      "Dokumen identitas dan legalitas badan usaha untuk kebutuhan administrasi dan verifikasi perusahaan.",
    items: [
      "Akta Pendirian dan Perubahan Perusahaan",
      "SK Kementerian Hukum dan HAM",
      "Nomor Induk Berusaha (NIB)",
      "NPWP Perusahaan",
    ],
  },
  {
    number: "02",
    title: "Kualifikasi dan Sertifikasi",
    description:
      "Dokumen kualifikasi badan usaha dan pendukung kegiatan konstruksi.",
    items: [
      "Sertifikat Badan Usaha (SBU)",
      "Kartu Tanda Anggota (KTA)",
      "Dokumen SMAP",
    ],
  },
  {
    number: "03",
    title: "Profil dan Pengalaman Perusahaan",
    description:
      "Informasi perusahaan, bidang usaha, serta referensi pengalaman pekerjaan.",
    items: [
      "Company Profile",
      "Daftar Pengalaman Pekerjaan",
      "Referensi Klien dan Mitra",
    ],
  },
];

export default function CompanyCredentials() {
  return (
    <section className="bg-white">
      <div className="container-bbm py-20 md:py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            CORPORATE DOCUMENTATION
          </span>

          <h1 className="mt-4">
            Profil dan Dokumen
            <span className="block">
              Perusahaan
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-600">
            PT Bhaskara Buana Mulya menyediakan informasi
            dan dokumen perusahaan untuk mendukung proses
            evaluasi vendor, prakualifikasi, administrasi,
            serta kebutuhan pengadaan dan tender proyek.
          </p>
        </div>

        {/* COMPANY INFORMATION */}
        <div className="mt-14 grid gap-6 border-y border-gray-200 py-8 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Company
            </p>
            <p className="mt-2 text-base font-semibold text-gray-900">
              PT Bhaskara Buana Mulya
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Established
            </p>
            <p className="mt-2 text-base font-semibold text-gray-900">
              2016
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Business Category
            </p>
            <p className="mt-2 text-base font-semibold text-gray-900">
              General Contractor & Engineering
            </p>
          </div>
        </div>

        {/* DOCUMENT GROUPS */}
        <div className="mt-16">
          <div className="mb-8 max-w-2xl">
            <h2>
              Informasi dan Dokumen Pendukung
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Kelompok dokumen perusahaan yang dapat digunakan
              sesuai kebutuhan administrasi dan proses evaluasi.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {documentGroups.map((group) => (
              <div
                key={group.number}
                className="rounded-xl border border-gray-200 p-7"
              >
                <p className="text-xs font-semibold tracking-wider text-gray-400">
                  {group.number}
                </p>

                <h3 className="mt-5 text-xl font-semibold text-gray-900">
                  {group.title}
                </h3>

                <p className="mt-3 min-h-16 text-sm leading-relaxed text-gray-600">
                  {group.description}
                </p>

                <div className="mt-6 border-t border-gray-200 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Document List
                  </p>

                  <ul className="mt-4 space-y-3">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-sm leading-relaxed text-gray-700"
                      >
                        <span className="text-gray-400">—</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CLIENT REFERENCES */}
        <div className="mt-16 flex flex-col gap-5 border-t border-gray-200 pt-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h3 className="text-lg font-semibold text-gray-900">
              Pengalaman dan Referensi Kerja Sama
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Lihat daftar organisasi dan perusahaan yang
              tercantum dalam rekam jejak kerja sama BBM.
            </p>
          </div>

          <Link
            href="/clients"
            className="inline-flex shrink-0 items-center gap-2 border-b border-gray-900 pb-1 text-sm font-medium text-gray-900 transition hover:opacity-60"
          >
            Lihat Daftar Klien
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* FOOTNOTE */}
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-gray-500">
          Ketersediaan dokumen dan informasi pendukung
          mengikuti status serta ketentuan administrasi
          perusahaan. Dokumen dapat disampaikan berdasarkan
          permintaan dan kebutuhan evaluasi calon mitra.
        </p>

      </div>
    </section>
  );
}
