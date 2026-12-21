import Link from "next/link";

const SERVICE_AREA =
  "Bekasi, Cikarang, Jakarta, Bogor, Depok, Tangerang, Karawang, dan wilayah lain di Indonesia sesuai kebutuhan proyek.";

export default function Footer() {
  const mapUrl =
    "https://www.google.com/maps/search/?api=1&query=PT+Bhaskara+Buana+Mulya+Bekasi";

  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-[#0B1320] text-slate-300">
      {/* SUBTLE DRAFTING GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:64px_64px]"
      />

      <div className="container-bbm relative z-10 py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-12 md:gap-10">
          {/* COMPANY */}
          <div className="md:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Corporate Office
            </p>
            <strong className="mt-2 block text-base font-semibold text-white">
              PT Bhaskara Buana Mulya
            </strong>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              General Contractor &amp; Engineering untuk fasilitas industri
              dan komersial—mencakup pekerjaan sipil, struktur, MEP,
              interior, serta dukungan pengadaan industri.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-slate-400">
              <Link href="/about" className="hover:text-emerald-400">
                About
              </Link>
              <Link href="/industries" className="hover:text-emerald-400">
                Industries
              </Link>
              <Link href="/capabilities" className="hover:text-emerald-400">
                Capabilities
              </Link>
              <Link href="/services" className="hover:text-emerald-400">
                Services
              </Link>
              <Link href="/projects" className="hover:text-emerald-400">
                Projects
              </Link>
              <Link href="/insights" className="hover:text-emerald-400">
                Insights
              </Link>
              <Link href="/contact" className="hover:text-emerald-400">
                Contact
              </Link>
            </div>
          </div>

          {/* OFFICE ADDRESS */}
          <div className="md:col-span-4">
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Alamat Kantor
            </p>

            <address className="not-italic text-sm leading-relaxed text-slate-200">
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
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 transition hover:text-emerald-300 hover:underline focus-visible:outline-none focus-visible:underline"
            >
              <span>Lihat Lokasi di Google Maps</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          {/* CONTACT */}
          <div className="md:col-span-3">
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Hubungi Kami
            </p>

            <div className="space-y-4 text-sm text-slate-200">
              <div>
                <span className="block font-mono text-[11px] text-slate-400">
                  Telepon Kantor
                </span>
                <a
                  href="tel:+622138716066"
                  className="mt-1 inline-block whitespace-nowrap hover:text-emerald-400 hover:underline"
                >
                  +62 21 3871 6066
                </a>
              </div>

              <div>
                <span className="block font-mono text-[11px] text-slate-400">
                  WhatsApp
                </span>
                <a
                  href="https://wa.me/6281297396612"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block whitespace-nowrap hover:text-emerald-400 hover:underline"
                >
                  +62 812 9739 6612
                </a>
              </div>

              <div>
                <span className="block font-mono text-[11px] text-slate-400">
                  Email
                </span>
                <a
                  href="mailto:adm.buanamulya@gmail.com"
                  className="mt-1 inline-block break-all hover:text-emerald-400 hover:underline"
                >
                  adm.buanamulya@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* SERVICE AREA */}
        <div className="mt-12 border-t border-white/10 pt-7">
          <p className="text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-300">Area Layanan:</span>{" "}
            {SERVICE_AREA}
          </p>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-6 font-mono text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} PT Bhaskara Buana Mulya. All Rights
            Reserved.
          </p>

          <p>General Contractor &amp; Engineering · Bekasi, Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
