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
    "Solusi konstruksi dan engineering untuk manufaktur, pergudangan & logistik, fasilitas komersial, dan institusional di Bekasi, Cikarang, dan Indonesia.",
  alternates: {
    canonical: `${baseUrl}/industries`,
  },
};

const industries = [
  {
    number: "01",
    title: "Manufaktur",
    anchor: "manufacturing-facilities",
    subtitle: "Industrial & Production Facilities",
    description:
      "Mendukung fasilitas produksi dengan perhatian pada tata letak peralatan, jalur utilitas, serta ekspansi area kerja tanpa mengganggu ritme operasi.",
    scope: [
      "Pabrik dan fasilitas produksi",
      "Bangunan pendukung proses produksi",
      "Pengembangan dan ekspansi fasilitas",
      "Infrastruktur pendukung operasional",
    ],
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    alt: "Dokumentasi fasilitas manufaktur dan bangunan industri di Bekasi",
  },
  {
    number: "02",
    title: "Pergudangan & Logistik",
    anchor: "warehousing-logistics",
    subtitle: "Distribution & Storage Facilities",
    description:
      "Perencanaan struktur dan perkerasan yang menyesuaikan beban penyimpanan, manuver armada, serta alur bongkar-muat di area distribusi.",
    scope: [
      "Gudang dan pusat distribusi",
      "Fasilitas penyimpanan barang",
      "Area loading dan docking",
      "Infrastruktur pendukung logistik",
    ],
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Dokumentasi bangunan dan struktur fasilitas pergudangan",
  },
  {
    number: "03",
    title: "Fasilitas Komersial",
    anchor: "commercial-facilities",
    subtitle: "Office & Business Environments",
    description:
      "Penataan ruang kerja, renovasi, dan integrasi MEP untuk kantor, area bisnis, serta fasilitas komersial yang tetap beroperasi.",
    scope: [
      "Gedung perkantoran dan bisnis",
      "Fasilitas retail dan komersial",
      "Ruang kerja dan lingkungan bisnis",
      "Pengembangan dan refurbishment fasilitas",
    ],
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Dokumentasi lingkungan interior fasilitas komersial",
  },
  {
    number: "04",
    title: "Fasilitas Institusional",
    anchor: "institutional-facilities",
    subtitle: "Public & Institutional Buildings",
    description:
      "Pelaksanaan pembangunan maupun peningkatan fasilitas publik dengan disiplin jadwal, kerapian area, dan kesesuaian spesifikasi teknis.",
    scope: [
      "Fasilitas pendidikan",
      "Bangunan layanan kesehatan",
      "Bangunan dan fasilitas institusional",
      "Renovasi dan peningkatan fasilitas",
    ],
    image: "/projects/industrial-1.jpg",
    alt: "Dokumentasi pekerjaan fasilitas dan bangunan institusional",
  },
] as const;

const industryRequirements = [
  {
    number: "01",
    title: "Operational Continuity",
    description:
      "Mengatur tahapan kerja agar aktivitas fasilitas eksisting tetap berjalan sesuai jadwal operasional.",
  },
  {
    number: "02",
    title: "Facility Requirements",
    description:
      "Menyesuaikan kebutuhan ruang, beban struktur, dan utilitas dengan fungsi utama bangunan.",
  },
  {
    number: "03",
    title: "Technical Specifications",
    description:
      "Mengacu pada gambar kerja, spesifikasi teknis, dan kondisi aktual di lapangan.",
  },
  {
    number: "04",
    title: "Site Conditions & Safety",
    description:
      "Menjaga akses lokasi, koordinasi antar-tim, serta prosedur K3 di area proyek.",
  },
] as const;

export default function IndustriesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO */}
      <section
        id="industries-hero"
        aria-labelledby="industries-hero-heading"
        className="relative border-b border-slate-200 bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a07_1px,transparent_1px),linear-gradient(to_bottom,#0f172a07_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_55%_at_50%_0%,#000_60%,transparent_100%)]"
        />

        <div className="container-bbm relative z-10 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pt-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-[1.5px] w-10 bg-emerald-600" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
                  Sektor Industri
                </p>
              </div>

              <h1
                id="industries-hero-heading"
                className="mt-7 max-w-4xl text-[clamp(3.1rem,7vw,6.2rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[#0B1320]"
              >
                Membangun untuk
                <span className="mt-2 block text-slate-400">
                  Berbagai Industri.
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
                Dukungan konstruksi dan engineering untuk fasilitas manufaktur,
                pergudangan, logistik, serta bangunan komersial dan institusional.
              </p>

              {/* QUICK SECTOR ANCHORS */}
              <div className="mt-7 flex flex-wrap gap-2">
                {industries.map((item) => (
                  <a
                    key={item.anchor}
                    href={`#${item.anchor}`}
                    className="inline-flex min-h-9 items-center gap-2 border border-slate-200 bg-white/90 px-3.5 py-1.5 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:border-emerald-600 hover:bg-emerald-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <span className="text-emerald-700 group-hover:text-white">
                      {item.number}
                    </span>
                    <span>{item.title}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="relative border-l-2 border-emerald-600 pl-6 lg:col-span-4 lg:pb-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Fokus Kami
              </p>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                Menyesuaikan metode kerja dengan fungsi fasilitas, beban
                operasional, dan kondisi aktual lokasi proyek.
              </p>

              <p className="mt-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0B1320]">
                Bekasi · Indonesia
              </p>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="group relative mt-14 aspect-[16/8] overflow-hidden border border-slate-200 bg-slate-200 sm:mt-16">
            <Image
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt="Dokumentasi proyek fasilitas industri PT Bhaskara Buana Mulya di Bekasi"
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/85 via-[#0B1320]/15 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center gap-3">
                <span className="h-[1.5px] w-8 bg-emerald-400" />
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-300 sm:text-xs">
                  Industrial Environments
                </p>
              </div>

              <p className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Memahami Kebutuhan Setiap Lingkungan Industri
              </p>
            </div>

            <div className="absolute right-5 top-5 hidden border border-white/25 bg-[#0B1320]/50 px-4 py-3 backdrop-blur-md sm:block">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90">
                PT Bhaskara Buana Mulya
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] font-medium uppercase tracking-[0.17em] text-slate-500">
            <p>Industrial &amp; Commercial Facilities</p>
            <p>Manufacturing · Logistics · Commercial</p>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section
        id="understanding-industries"
        aria-labelledby="understanding-industries-heading"
        className="container-bbm py-20 sm:py-28 lg:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Understanding Industries
            </p>

            <h2
              id="understanding-industries-heading"
              className="mt-5 text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[#0B1320] sm:text-4xl lg:text-[2.6rem]"
            >
              Kebutuhan Tiap Sektor Tidak Bisa Disamaratakan.
            </h2>

            <div className="mt-7 h-[2px] w-14 bg-emerald-600" />
          </div>

          <div className="space-y-6 lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-9 text-slate-800 sm:text-xl sm:leading-10">
              Pabrik aktif, pusat distribusi, dan gedung komersial memiliki
              pola lalu lintas, standar utilitas, serta batas toleransi kerja
              yang berbeda.
            </p>

            <p className="text-sm leading-8 text-slate-600">
              Pendekatan BBM menyesuaikan urutan pekerjaan, metode lapangan,
              dan koordinasi teknis—baik untuk pembangunan baru, ekspansi area,
              maupun peningkatan fasilitas yang sedang beroperasi.
            </p>
          </div>
        </div>
      </section>

      {/* INDUSTRY PORTFOLIO */}
      <section
        id="industry-portfolio"
        aria-labelledby="industry-portfolio-heading"
        className="scroll-mt-24 border-y border-slate-200 bg-[#F5F7F8]"
      >
        <div className="container-bbm py-20 sm:py-28 lg:py-32">
          <div className="flex flex-col justify-between gap-7 border-b border-slate-200 pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
                Industry Sectors
              </p>

              <h2
                id="industry-portfolio-heading"
                className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#0B1320] sm:text-5xl"
              >
                Sektor yang Kami Dukung.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-8 text-slate-600">
              Cakupan fasilitas dengan karakter operasional dan persyaratan
              teknis yang berbeda.
            </p>
          </div>

          <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-24 lg:space-y-28">
            {industries.map((industry, index) => (
              <article
                key={industry.number}
                id={industry.anchor}
                className="grid scroll-mt-28 gap-9 lg:grid-cols-12 lg:items-center lg:gap-14"
              >
                {/* IMAGE */}
                <div
                  className={`group relative aspect-[5/4] overflow-hidden border border-slate-200 bg-slate-200 lg:col-span-7 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={industry.image}
                    alt={industry.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.04]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/45 via-transparent to-transparent" />

                  <div className="absolute left-5 top-5 border border-slate-900/15 bg-white/95 px-3.5 py-2 backdrop-blur-sm sm:left-6 sm:top-6">
                    <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#0B1320]">
                      SEKTOR {industry.number}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute bottom-4 right-6 font-mono text-5xl font-semibold tracking-[-0.06em] text-white/75 sm:bottom-6 sm:right-8 sm:text-6xl"
                  >
                    {industry.number}
                  </span>
                </div>

                {/* CONTENT */}
                <div
                  className={`lg:col-span-5 ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700 sm:text-[11px]">
                    {industry.subtitle}
                  </p>

                  <h3 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#0B1320] sm:text-4xl lg:text-[2.5rem]">
                    {industry.title}
                  </h3>

                  <div className="mt-5 h-[2px] w-12 bg-emerald-600" />

                  <p className="mt-6 text-sm leading-8 text-slate-600">
                    {industry.description}
                  </p>

                  <div className="mt-8 border-t border-slate-300 pt-6">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Karakteristik Fasilitas
                    </p>

                    <ul className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                      {industry.scope.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                        >
                          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRY REQUIREMENTS */}
      <section
        id="project-environments"
        aria-labelledby="project-environments-heading"
        className="container-bbm py-20 sm:py-28 lg:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Understanding Project Environments
            </p>

            <h2
              id="project-environments-heading"
              className="mt-5 text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-[#0B1320] sm:text-5xl"
            >
              Parameter yang Dijaga di Lapangan.
            </h2>

            <div className="mt-7 h-[2px] w-14 bg-emerald-600" />

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Penentuan metode pelaksanaan selalu berangkat dari kesiapan
              akses, spesifikasi kontrak, dan risiko area sekitar.
            </p>

            <Link
              href="/capabilities"
              className="group mt-8 inline-flex items-center gap-3 border-b border-[#0B1320] pb-2.5 text-sm font-semibold text-[#0B1320] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              <span>Pelajari Kapabilitas Kami</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {industryRequirements.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-[44px_1fr] gap-4 border-t border-slate-200 py-7 sm:grid-cols-[56px_1fr]"
              >
                <span className="pt-1 font-mono text-xs font-bold tracking-wider text-emerald-700">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#0B1320] sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}

            <div className="border-t border-slate-200" />
          </div>
        </div>
      </section>

      {/* PROJECT DOCUMENTATION */}
      <section
        id="project-documentation"
        aria-labelledby="project-documentation-heading"
        className="border-y border-slate-200 bg-[#F5F7F8]"
      >
        <div className="container-bbm py-20 sm:py-28 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
                Project Documentation
              </p>

              <h2
                id="project-documentation-heading"
                className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#0B1320] sm:text-5xl"
              >
                Dokumentasi Pekerjaan Kami.
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm leading-8 text-slate-600">
                Cuplikan dokumentasi pelaksanaan yang relevan dengan sektor
                industri dan utilitas.
              </p>

              <Link
                href="/projects"
                className="group mt-6 inline-flex items-center gap-3 border-b border-[#0B1320] pb-2.5 text-sm font-semibold text-[#0B1320] transition-colors hover:border-emerald-600 hover:text-emerald-700"
              >
                <span>Jelajahi Portofolio Proyek</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <div className="group relative aspect-[5/3] overflow-hidden border border-slate-200 bg-slate-200">
              <Image
                src="/projects/electrical-1.jpg"
                alt="Dokumentasi pekerjaan instalasi engineering elektrikal"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.04]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/65 to-transparent" />

              <p className="absolute bottom-5 left-6 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                Electrical Works
              </p>
            </div>

            <div className="group relative aspect-[5/3] overflow-hidden border border-slate-200 bg-slate-200">
              <Image
                src="/projects/factory-bekasi/industrial-2.jpg"
                alt="Dokumentasi pekerjaan konstruksi struktur industri"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.04]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/65 to-transparent" />

              <p className="absolute bottom-5 left-6 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                Industrial Construction
              </p>
            </div>
          </div>

          <p className="mt-5 text-xs leading-6 text-slate-500">
            Referensi proyek ditampilkan dengan memperhatikan kerahasiaan data
            dan izin pihak terkait.
          </p>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section
        id="industries-cta"
        aria-labelledby="industries-cta-heading"
        className="relative isolate overflow-hidden border-t border-emerald-500/25 bg-[#0B1320] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
        />

        <div className="container-bbm relative z-10 py-20 sm:py-28 lg:py-32">
          <div className="grid gap-10 border border-white/10 bg-slate-950/60 p-7 sm:p-10 lg:grid-cols-12 lg:items-end lg:p-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-[1.5px] w-9 bg-emerald-400" />
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-400">
                  Mari Berkolaborasi
                </p>
              </div>

              <h2
                id="industries-cta-heading"
                className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
              >
                Diskusikan Kebutuhan Proyek Anda.
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-8 text-slate-300">
                Sampaikan sektor fasilitas, target waktu, atau BOQ awal untuk
                pembahasan teknis bersama tim kami.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact"
                className="group inline-flex min-h-14 w-full items-center justify-center gap-3 bg-emerald-600 px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-emerald-500 sm:w-auto"
              >
                <span>Diskusikan Proyek Anda</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400 sm:flex-row sm:items-center">
            <p>
              PT Bhaskara Buana Mulya
              <span aria-hidden="true" className="mx-3 text-emerald-400">
                /
              </span>
              Engineering &amp; Construction
            </p>

            <p className="text-slate-500">Bekasi, Indonesia</p>
          </div>
        </div>
      </section>
    </main>
  );
}
