export default function Footer() {
  const mapUrl =
    "https://www.google.com/maps/search/?api=1&query=PT+Bhaskara+Buana+Mulya+Bekasi";

  return (
    <footer className="border-t border-slate-300 bg-slate-50">
      <div className="container-bbm py-14 md:py-16">

        <div className="grid gap-10 md:grid-cols-3 md:gap-12">

          {/* COMPANY */}
          <div>
            <strong className="text-slate-900">
              PT Bhaskara Buana Mulya
            </strong>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-700">
              Perusahaan General Contractor & Engineering yang
              berfokus pada pelaksanaan proyek konstruksi industri
              dan komersial, meliputi pekerjaan sipil, struktur,
              mekanikal, elektrikal, plumbing, serta pekerjaan interior.
            </p>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              Berdiri sejak 2016 dan berbasis di Bekasi, Indonesia.
              Kami juga mendukung kebutuhan proyek melalui pengadaan
              material dan peralatan industri.
            </p>
          </div>

          {/* OFFICE ADDRESS */}
          <div>
            <p className="mb-3 font-semibold text-slate-900">
              Alamat Kantor
            </p>

            <address className="not-italic text-sm leading-relaxed text-slate-700">
              Jl. Raya Kedaung, RT.002/RW.004
              <br />
              Cimuning, Kec. Mustika Jaya
              <br />
              Kota Bekasi, Jawa Barat 17155
              <br />
              Indonesia
            </address>

            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-medium
                         text-emerald-600 hover:underline
                         focus-visible:outline-none focus-visible:underline"
            >
              Lihat Lokasi di Google Maps →
            </a>
          </div>

          {/* CONTACT */}
          <div>
            <p className="mb-3 font-semibold text-slate-900">
              Hubungi Kami
            </p>

            <div className="space-y-4 text-sm text-slate-700">

              <div>
                <span className="block text-xs text-slate-500">
                  Telepon Kantor
                </span>
                <a
                  href="tel:+622138716066"
                  className="mt-1 inline-block hover:underline"
                >
                  +62 21 3871 6066
                </a>
              </div>

              <div>
                <span className="block text-xs text-slate-500">
                  WhatsApp
                </span>
                <a
                  href="https://wa.me/6281297396612"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block hover:underline"
                >
                  +62 812 9739 6612
                </a>
              </div>

              <div>
                <span className="block text-xs text-slate-500">
                  Email
                </span>
                <a
                  href="mailto:adm.buanamulya@gmail.com"
                  className="mt-1 inline-block break-all hover:underline"
                >
                  adm.buanamulya@gmail.com
                </a>
              </div>

            </div>
          </div>

        </div>

        {/* SERVICE AREA */}
        <div className="mt-12 border-t border-slate-300 pt-8">
          <p className="text-xs leading-relaxed text-slate-500">
            Area Layanan: Bekasi, Cikarang, Jakarta, Bogor, Depok,
            Tangerang, Karawang, dan wilayah lain di Indonesia
            sesuai kebutuhan proyek.
          </p>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-300 pt-6
                        text-xs text-slate-500 md:flex-row md:items-center
                        md:justify-between">
          <p>
            © {new Date().getFullYear()} PT Bhaskara Buana Mulya.
            All Rights Reserved.
          </p>

          <p>
            General Contractor & Engineering | Indonesia
          </p>
        </div>

      </div>
    </footer>
  );
}
