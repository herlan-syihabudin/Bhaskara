
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sektor Industri | PT Bhaskara Buana Mulya",
  description:
    "PT Bhaskara Buana Mulya mendukung kebutuhan fasilitas manufaktur, pergudangan, logistik, komersial dan institusional melalui solusi konstruksi dan engineering.",
  keywords: [
    "kontraktor industri Indonesia",
    "konstruksi fasilitas manufaktur",
    "konstruksi gudang",
    "kontraktor fasilitas industri",
    "industrial construction Indonesia",
    "industrial engineering Indonesia",
    "PT Bhaskara Buana Mulya",
  ],
};

const industries = [
  {
    number: "01",
    title: "Manufaktur",
    anchor: "manufacturing-facilities",
    subtitle: "Industrial & Production Facilities",
    description:
      "Fasilitas manufaktur memiliki kebutuhan yang berkaitan erat dengan proses produksi, tata letak fasilitas dan kelangsungan operasional. Lingkungan pekerjaan dapat mencakup pembangunan fasilitas baru, pengembangan area produksi hingga peningkatan bangunan pendukung kegiatan industri.",
    scope: [
      "Pabrik dan fasilitas produksi",
      "Bangunan pendukung proses produksi",
      "Pengembangan dan ekspansi fasilitas",
      "Infrastruktur pendukung operasional",
    ],
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    alt: "Dokumentasi fasilitas manufaktur dan bangunan industri",
  },
  {
    number: "02",
    title: "Pergudangan & Logistik",
    anchor: "warehousing-logistics",
    subtitle: "Distribution & Storage Facilities",
    description:
      "Fasilitas pergudangan dan logistik membutuhkan lingkungan bangunan yang mendukung penyimpanan, pergerakan barang dan aktivitas distribusi. Perhatian terhadap tata letak, akses kendaraan, area bongkar muat dan kebutuhan operasional menjadi bagian penting dalam perencanaan pekerjaan.",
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
      "Bangunan komersial dirancang untuk mendukung aktivitas bisnis, pelayanan dan kenyamanan pengguna. Kebutuhan fasilitas dapat melibatkan pengembangan ruang, penyesuaian fungsi bangunan, pembaruan lingkungan kerja serta peningkatan kualitas fasilitas yang telah beroperasi.",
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
      "Fasilitas institusional memiliki karakteristik penggunaan dan persyaratan yang beragam sesuai fungsi bangunan. Pelaksanaan pekerjaan perlu memperhatikan kebutuhan pengguna, spesifikasi fasilitas, ketentuan teknis serta keberlangsungan aktivitas di lingkungan terkait.",
    scope: [
      "Fasilitas pendidikan",
      "Bangunan layanan kesehatan",
      "Bangunan dan fasilitas institusional",
      "Renovasi dan peningkatan fasilitas",
    ],
    image: "/projects/industrial-1.jpg",
    alt: "Dokumentasi pekerjaan fasilitas dan bangunan institusional",
  },
];

const industryRequirements = [
  {
    number: "01",
    title: "Operational Continuity",
    description:
      "Mempertimbangkan aktivitas dan kebutuhan operasional fasilitas, termasuk penyesuaian pelaksanaan pekerjaan pada bangunan yang masih digunakan.",
  },
  {
    number: "02",
    title: "Facility Requirements",
    description:
      "Memahami fungsi bangunan, kebutuhan ruang, infrastruktur pendukung serta karakteristik fasilitas yang menjadi bagian dari lingkup pekerjaan.",
  },
  {
    number: "03",
    title: "Technical Specifications",
    description:
      "Memperhatikan gambar kerja, spesifikasi teknis, persyaratan proyek dan kondisi aktual lokasi sebagai dasar pelaksanaan pekerjaan.",
  },
  {
    number: "04",
    title: "Site Conditions & Safety",
    description:
      "Mempertimbangkan kondisi lapangan, akses pekerjaan, koordinasi aktivitas serta persyaratan keselamatan yang berlaku di lingkungan proyek.",
  },
];

export default function IndustriesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section className="relative border-b border-slate-200">
        <div className="container-bbm pb-16 pt-24 sm:pb-20 sm:pt-32 lg:pt-36">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-emerald-600" />
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700">
                  Sektor Industri
                </p>
              </div>

              <h1 className="mt-8 max-w-4xl text-[clamp(3.2rem,7vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.065em] text-[#101C2B]">
                Membangun untuk
                <span className="mt-2 block text-slate-400">
                  Berbagai Industri.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
                Mendukung kebutuhan fasilitas industri,
                manufaktur, pergudangan, logistik dan
                lingkungan komersial melalui solusi
                konstruksi dan engineering.
              </p>
            </div>

            <div className="relative border-l-2 border-emerald-600 pl-6 lg:col-span-4 lg:pb-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Fokus Kami
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                Memahami karakteristik setiap fasilitas,
                kebutuhan pengguna dan kondisi lingkungan
                pekerjaan sebagai dasar dalam mendukung
                kebutuhan proyek.
              </p>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.18em] text-[#101C2B]">
                Bekasi, Indonesia
              </p>
            </div>

          </div>

          {/* HERO IMAGE */}
          <div className="group relative mt-14 aspect-[16/8] overflow-hidden bg-slate-200 sm:mt-20">
            <Image
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt="Dokumentasi proyek fasilitas industri PT Bhaskara Buana Mulya"
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/85 via-[#101C2B]/10 to-transparent" />
            <div className="absolute inset-0 bg-[#101C2B]/5 transition-colors duration-700 group-hover:bg-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/75 sm:text-xs">
                  Industrial Environments
                </p>
              </div>

              <p className="mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Memahami Kebutuhan Setiap Lingkungan Industri
              </p>
            </div>

            <div className="absolute right-5 top-5 hidden border border-white/30 bg-[#101C2B]/35 px-4 py-3 backdrop-blur-md sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                PT Bhaskara Buana Mulya
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.17em] text-slate-500">
              Industrial & Commercial Facilities
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.17em] text-slate-400">
              Manufacturing / Logistics / Commercial
            </p>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Understanding Industries
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#101C2B] sm:text-4xl lg:text-[2.7rem]">
              Setiap Industri Memiliki Kebutuhan Berbeda.
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-9 text-slate-700 sm:text-xl sm:leading-10">
              Setiap lingkungan industri memiliki
              karakteristik fasilitas, kebutuhan operasional
              dan persyaratan teknis yang berbeda. Faktor
              tersebut memengaruhi bagaimana suatu
              pekerjaan direncanakan dan dilaksanakan.
            </p>

            <p className="mt-7 text-sm leading-8 text-slate-600">
              PT Bhaskara Buana Mulya mendukung kebutuhan
              proyek pada berbagai sektor dengan
              memperhatikan fungsi bangunan, aktivitas
              pengguna, kondisi eksisting serta kebutuhan
              fasilitas yang menjadi bagian dari pekerjaan.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Pendekatan ini menjadi dasar dalam memahami
              kebutuhan proyek, baik untuk pembangunan
              fasilitas baru, pengembangan bangunan maupun
              peningkatan fasilitas yang telah beroperasi.
            </p>
          </div>

        </div>
      </section>

      {/* INDUSTRY PORTFOLIO */}
      <section
        id="industry-portfolio"
        className="scroll-mt-24 border-y border-slate-200 bg-[#F5F7F8]"
      >
        <div className="container-bbm py-20 sm:py-28 lg:py-32">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
                Industry Sectors
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
                Sektor yang Kami Dukung.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-8 text-slate-600">
              Cakupan sektor dengan kebutuhan fasilitas
              dan karakteristik lingkungan pekerjaan
              yang beragam.
            </p>
          </div>

          <div className="mt-16 space-y-20 sm:mt-24 sm:space-y-28 lg:space-y-32">

            {industries.map((industry, index) => (
              <article
                key={industry.number}
                id={industry.anchor}
                className="grid scroll-mt-28 gap-9 lg:grid-cols-12 lg:items-center lg:gap-14"
              >

                {/* IMAGE */}
                <div
                  className={`group relative aspect-[5/4] overflow-hidden bg-slate-200 lg:col-span-7 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={industry.image}
                    alt={industry.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.045]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="absolute left-5 top-5 border border-white/60 bg-white/95 px-4 py-3 backdrop-blur-sm sm:left-7 sm:top-7">
                    <span className="text-[10px] font-bold tracking-[0.18em] text-[#101C2B]">
                      SEKTOR {industry.number}
                    </span>
                  </div>

                  <span className="absolute bottom-5 right-6 text-5xl font-semibold tracking-[-0.07em] text-white/75 sm:bottom-7 sm:right-8 sm:text-6xl">
                    {industry.number}
                  </span>
                </div>

                {/* CONTENT */}
                <div
                  className={`lg:col-span-5 ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700 sm:text-[11px]">
                    {industry.subtitle}
                  </p>

                  <h3 className="mt-5 text-3xl font-semibold leading-[1.1] tracking-[-0.045em] text-[#101C2B] sm:text-4xl lg:text-[2.6rem]">
                    {industry.title}
                  </h3>

                  <div className="mt-6 h-1 w-12 bg-emerald-600" />

                  <p className="mt-7 text-sm leading-8 text-slate-600">
                    {industry.description}
                  </p>

                  <div className="mt-9 border-t border-slate-300 pt-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Karakteristik Fasilitas
                    </p>

                    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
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
      <section className="container-bbm py-20 sm:py-28 lg:py-32">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Understanding Project Environments
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-[-0.05em] text-[#101C2B] sm:text-5xl">
              Memperhatikan Kebutuhan di Setiap Lingkungan Pekerjaan.
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />

            <p className="mt-7 text-sm leading-8 text-slate-600">
              Setiap fasilitas memiliki kondisi dan
              persyaratan tersendiri. Pemahaman terhadap
              lingkungan pekerjaan menjadi bagian penting
              dalam menentukan pendekatan pelaksanaan
              yang sesuai dengan kebutuhan proyek.
            </p>

            <Link
              href="/capabilities"
              className="group mt-9 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              Pelajari Kapabilitas Kami
              <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {industryRequirements.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-[42px_1fr] gap-4 border-t border-slate-200 py-7 sm:grid-cols-[52px_1fr]"
              >
                <span className="pt-1 text-xs font-bold tracking-wider text-emerald-700">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#101C2B] sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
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
      <section className="border-y border-slate-200 bg-[#F5F7F8]">
        <div className="container-bbm py-20 sm:py-28 lg:py-32">

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
                Project Documentation
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
                Dokumentasi Pekerjaan Kami.
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm leading-8 text-slate-600">
                Dokumentasi pilihan dari pekerjaan
                konstruksi dan engineering yang menjadi
                bagian dari aktivitas proyek BBM.
              </p>

              <Link
                href="/projects"
                className="group mt-6 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
              >
                Jelajahi Portofolio Proyek
                <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>

          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2">

            <div className="group relative aspect-[5/3] overflow-hidden bg-slate-200">
              <Image
                src="/projects/electrical-1.jpg"
                alt="Dokumentasi pekerjaan instalasi engineering elektrikal"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.045]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/60 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />

              <p className="absolute bottom-5 left-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                Electrical Works
              </p>
            </div>

            <div className="group relative aspect-[5/3] overflow-hidden bg-slate-200">
              <Image
                src="/projects/factory-bekasi/industrial-2.jpg"
                alt="Dokumentasi pekerjaan konstruksi struktur industri"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.045]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/60 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />

              <p className="absolute bottom-5 left-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                Industrial Construction
              </p>
            </div>

          </div>

          <p className="mt-5 text-xs leading-6 text-slate-500">
            Dokumentasi dan referensi proyek ditampilkan
            dengan memperhatikan ketentuan kerahasiaan
            serta izin dari pihak terkait.
          </p>

        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative isolate overflow-hidden border-t border-white/10 bg-[#0B1724] text-white">

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

        <div className="container-bbm relative py-20 sm:py-28 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-emerald-400" />

                <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-400">
                  Mari Berkolaborasi
                </p>
              </div>

              <h2 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                Mari Diskusikan Kebutuhan Proyek Anda.
              </h2>

              <p className="mt-7 max-w-xl text-sm leading-8 text-slate-300">
                Hubungi PT Bhaskara Buana Mulya untuk
                membahas kebutuhan fasilitas, konstruksi
                dan engineering bagi lingkungan industri
                maupun komersial Anda.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact"
                className="group inline-flex min-h-14 w-full items-center justify-center bg-emerald-600 px-8 py-5 text-sm font-semibold text-white transition-all duration-300 hover:bg-emerald-500 hover:shadow-[0_12px_35px_rgba(31,122,95,0.2)] sm:w-auto"
              >
                Diskusikan Proyek Anda

                <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>

          </div>

          <div className="mt-20 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 sm:flex-row sm:items-center">

            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              PT Bhaskara Buana Mulya
              <span className="mx-3 text-emerald-400">/</span>
              Engineering & Construction
            </p>

            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
              Bekasi, Indonesia
            </p>

          </div>

        </div>
      </section>

    </main>
  );
}
