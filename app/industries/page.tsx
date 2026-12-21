
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Sektor Industri | PT Bhaskara Buana Mulya",
  description:
    "Pekerjaan konstruksi dan engineering untuk fasilitas manufaktur, pergudangan, komersial, dan institusional. Berbasis di Bekasi, Indonesia.",
  alternates: {
    canonical: `${baseUrl}/industries`,
  },
};

const industries = [
  {
    number: "01",
    id: "manufacturing",
    title: "Manufaktur",
    subtitle: "Manufacturing Facilities",
    description:
      "Mendukung pekerjaan konstruksi dan instalasi pada fasilitas produksi, termasuk pengembangan area kerja, bangunan pendukung, dan kebutuhan utilitas.",
    scope: [
      "Fasilitas dan bangunan produksi",
      "Bangunan pendukung operasional",
      "Pengembangan dan renovasi area pabrik",
      "Instalasi dan infrastruktur pendukung",
    ],
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    alt: "Fasilitas industri dan area produksi",
  },
  {
    number: "02",
    id: "warehouse-logistics",
    title: "Pergudangan & Logistik",
    subtitle: "Warehouse & Logistics",
    description:
      "Pekerjaan konstruksi dan pengembangan fasilitas pergudangan dengan memperhatikan fungsi penyimpanan, pergerakan kendaraan, serta kebutuhan area bongkar-muat.",
    scope: [
      "Bangunan gudang dan area penyimpanan",
      "Area loading dan unloading",
      "Pengembangan fasilitas distribusi",
      "Pekerjaan infrastruktur pendukung",
    ],
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Pekerjaan konstruksi fasilitas pergudangan",
  },
  {
    number: "03",
    id: "commercial",
    title: "Fasilitas Komersial",
    subtitle: "Commercial Facilities",
    description:
      "Mendukung pembangunan, renovasi, dan penyesuaian fasilitas komersial agar ruang dan instalasi bangunan sesuai dengan kebutuhan penggunaannya.",
    scope: [
      "Gedung perkantoran",
      "Area usaha dan komersial",
      "Renovasi dan penataan ruang",
      "Pekerjaan instalasi elektrikal",
    ],
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Pekerjaan interior dan fasilitas perkantoran",
  },
  {
    number: "04",
    id: "institutional",
    title: "Fasilitas Institusional",
    subtitle: "Institutional Facilities",
    description:
      "Pekerjaan pembangunan, renovasi, dan peningkatan fasilitas institusional dengan memperhatikan fungsi bangunan, kebutuhan pengguna, serta spesifikasi pekerjaan.",
    scope: [
      "Fasilitas pendidikan",
      "Fasilitas kesehatan",
      "Bangunan institusional",
      "Renovasi dan peningkatan fasilitas",
    ],
    image: "/projects/industrial-1.jpg",
    alt: "Pekerjaan konstruksi fasilitas institusional",
  },
] as const;

const industryRequirements = [
  {
    number: "01",
    title: "Aktivitas Operasional",
    description:
      "Menyesuaikan tahapan pekerjaan dengan aktivitas fasilitas yang masih berjalan dan jadwal operasional pengguna.",
  },
  {
    number: "02",
    title: "Fungsi Bangunan",
    description:
      "Memperhatikan fungsi ruang, kondisi bangunan, serta kebutuhan instalasi dan fasilitas pendukung.",
  },
  {
    number: "03",
    title: "Gambar dan Spesifikasi",
    description:
      "Mengacu pada gambar kerja, spesifikasi teknis, dan kondisi aktual di lapangan sebagai dasar pelaksanaan.",
  },
  {
    number: "04",
    title: "Kondisi Lapangan dan Keselamatan",
    description:
      "Memperhatikan akses lokasi, koordinasi pekerjaan, serta penerapan ketentuan K3 selama pekerjaan berlangsung.",
  },
] as const;

export default function IndustriesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO */}
      <section
        aria-labelledby="industries-heading"
        className="relative border-b border-slate-200"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "linear-gradient(to bottom, black, transparent 90%)",
          }}
        />

        <div className="container-bbm relative py-24 sm:py-28 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Industries We Serve
                </p>
              </div>

              <h1
                id="industries-heading"
                className="mt-7 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl"
              >
                Membangun untuk
                <span className="block text-slate-500">
                  Berbagai Industri.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                Setiap bangunan memiliki kebutuhan dan tantangan yang
                berbeda. Kami mendukung pekerjaan konstruksi dan
                engineering untuk fasilitas industri, pergudangan,
                area komersial, dan bangunan institusional.
              </p>
            </div>

            <div className="border-t border-slate-300 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Area Operasional
              </p>

              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                Bekasi, Indonesia
              </p>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Mendukung kebutuhan proyek industri dan komersial
                sesuai lingkup pekerjaan dan lokasi proyek.
              </p>
            </div>
          </div>

          {/* SECTOR NAVIGATION */}
          <nav
            aria-label="Navigasi sektor industri"
            className="mt-14 flex flex-wrap gap-3 border-t border-slate-200 pt-7"
          >
            {industries.map((industry) => (
              <a
                key={industry.id}
                href={`#${industry.id}`}
                className="group inline-flex items-center gap-2 border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-700"
              >
                {industry.title}
                <span
                  aria-hidden="true"
                  className="text-slate-400 transition-transform group-hover:translate-y-0.5 group-hover:text-emerald-600"
                >
                  ↓
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Fokus Kami
            </p>

            <h2 className="mt-5 max-w-lg text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Kebutuhan Tiap Sektor Tidak Bisa Disamaratakan.
            </h2>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-lg leading-8 text-slate-700">
              Pabrik aktif, pusat distribusi, dan gedung komersial
              memiliki pola aktivitas, kebutuhan utilitas, serta
              batasan operasional yang berbeda.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Karena itu, lingkup pekerjaan dan cara pelaksanaannya
              perlu disesuaikan dengan fungsi fasilitas serta kondisi
              di lapangan. Hal ini menjadi perhatian kami sejak
              persiapan pekerjaan hingga pelaksanaan proyek.
            </p>
          </div>
        </div>
      </section>

      {/* INDUSTRY SECTORS */}
      <section
        aria-labelledby="sector-heading"
        className="border-y border-slate-200 bg-slate-50/60"
      >
        <div className="container-bbm py-20 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Sektor dan Lingkup Pekerjaan
            </p>

            <h2
              id="sector-heading"
              className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl"
            >
              Pekerjaan untuk Berbagai Jenis Fasilitas.
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-600">
              Berikut beberapa sektor yang berkaitan dengan lingkup
              pekerjaan konstruksi dan engineering PT Bhaskara
              Buana Mulya.
            </p>
          </div>

          <div className="mt-14 space-y-16 sm:mt-20 sm:space-y-24">
            {industries.map((industry, index) => (
              <article
                key={industry.id}
                id={industry.id}
                className="scroll-mt-28"
              >
                <div
                  className={`grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-14 ${
                    index % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""
                  }`}
                >
                  {/* IMAGE */}
                  <div className="lg:col-span-7">
                    <div className="group relative aspect-[16/10] overflow-hidden bg-slate-200">
                      <Image
                        src={industry.image}
                        alt={industry.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

                      <div className="absolute bottom-5 left-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80">
                          {industry.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold tabular-nums text-emerald-600">
                        {industry.number}
                      </span>
                      <span className="h-px flex-1 bg-slate-300" />
                    </div>

                    <h3 className="mt-6 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl">
                      {industry.title}
                    </h3>

                    <p className="mt-5 text-sm leading-8 text-slate-600">
                      {industry.description}
                    </p>

                    <div className="mt-8 border-t border-slate-300 pt-6">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Lingkup Pekerjaan
                      </p>

                      <ul className="mt-5 space-y-3">
                        {industry.scope.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-emerald-600"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECT REQUIREMENTS */}
      <section
        aria-labelledby="requirements-heading"
        className="container-bbm py-20 sm:py-28"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Project Considerations
            </p>

            <h2
              id="requirements-heading"
              className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl"
            >
              Hal yang Kami Perhatikan dalam Pelaksanaan.
            </h2>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Sebelum pekerjaan dimulai, ada beberapa hal yang perlu
              dipahami agar pelaksanaan sesuai dengan kebutuhan
              proyek dan kondisi lokasi.
            </p>

            <Link
              href="/capabilities"
              className="group mt-8 inline-flex items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-700"
            >
              Lihat Kapabilitas Kami
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              >
                ↗
              </span>
            </Link>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {industryRequirements.map((item) => (
              <div
                key={item.number}
                className="grid gap-4 border-t border-slate-300 py-7 sm:grid-cols-[56px_1fr]"
              >
                <span className="text-sm font-semibold tabular-nums text-emerald-600">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold text-slate-950">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECT DOCUMENTATION */}
      <section
        aria-labelledby="documentation-heading"
        className="border-y border-slate-200 bg-slate-50/60"
      >
        <div className="container-bbm py-20 sm:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Project Documentation
              </p>

              <h2
                id="documentation-heading"
                className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl"
              >
                Dokumentasi Pekerjaan.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-8 text-slate-600">
                Beberapa dokumentasi pekerjaan yang menggambarkan
                kegiatan konstruksi dan instalasi di lapangan.
              </p>
            </div>

            <Link
              href="/projects"
              className="group inline-flex shrink-0 items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-700"
            >
              Lihat Proyek Lainnya
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              >
                ↗
              </span>
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="group">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <Image
                  src="/projects/electrical-1.jpg"
                  alt="Dokumentasi pekerjaan instalasi elektrikal"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-900">
                  Electrical Engineering
                </p>
                <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  Project Documentation
                </span>
              </div>
            </div>

            <div className="group">
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                <Image
                  src="/projects/factory-bekasi/industrial-2.jpg"
                  alt="Dokumentasi pekerjaan konstruksi fasilitas industri"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-900">
                  Industrial Construction
                </p>
                <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  Project Documentation
                </span>
              </div>
            </div>
          </div>

          <p className="mt-8 text-xs leading-6 text-slate-500">
            Dokumentasi ditampilkan sesuai dengan lingkup pekerjaan
            dan izin publikasi yang tersedia.
          </p>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-[#101c2b] text-white">
        <div className="container-bbm py-20 sm:py-24">
          <div className="relative overflow-hidden border border-white/15 px-7 py-12 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/[0.07]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border border-white/[0.07]"
            />

            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-emerald-400" />
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                    Mari Berkolaborasi
                  </p>
                </div>

                <h2 className="mt-6 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  Mari Diskusikan
                  <span className="block text-slate-400">
                    Kebutuhan Proyek Anda.
                  </span>
                </h2>

                <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-300">
                  Sampaikan kebutuhan fasilitas, lingkup pekerjaan,
                  atau rencana proyek Anda untuk pembahasan lebih
                  lanjut bersama tim kami.
                </p>
              </div>

              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-4 border border-emerald-400 bg-emerald-500 px-6 py-4 text-sm font-semibold text-white transition-colors hover:border-emerald-300 hover:bg-emerald-600"
                >
                  Konsultasikan Proyek
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 text-[10px] uppercase tracking-[0.18em] text-slate-400 sm:flex-row">
            <p>PT Bhaskara Buana Mulya</p>
            <p>Engineering / Construction / Project Execution</p>
          </div>
        </div>
      </section>
    </main>
  );
}
