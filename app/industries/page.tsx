
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sektor Industri | PT Bhaskara Buana Mulya",
  description:
    "Solusi konstruksi, engineering dan general contracting untuk fasilitas industri, manufaktur, pergudangan, logistik dan komersial di Indonesia.",
  keywords: [
    "kontraktor industri Indonesia",
    "kontraktor umum Bekasi",
    "konstruksi pabrik",
    "jasa konstruksi gudang",
    "industrial engineering Indonesia",
    "kontraktor MEP",
    "civil structural contractor",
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
      "Mendukung kebutuhan fasilitas manufaktur melalui pekerjaan konstruksi yang terkoordinasi, meliputi pekerjaan sipil dan struktural, instalasi engineering serta peningkatan fasilitas. Setiap pelaksanaan mempertimbangkan kebutuhan operasional, spesifikasi teknis dan kondisi lapangan.",
    scope: [
      "Pabrik dan fasilitas produksi",
      "Bangunan pendukung proses produksi",
      "Modifikasi dan ekspansi fasilitas",
      "Infrastruktur utilitas industri",
    ],
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    alt: "Dokumentasi proyek konstruksi fasilitas manufaktur",
  },
  {
    number: "02",
    title: "Pergudangan & Logistik",
    anchor: "warehousing-logistics",
    subtitle: "Distribution & Storage Infrastructure",
    description:
      "Pekerjaan konstruksi dan engineering untuk fasilitas pergudangan, distribusi dan logistik. Lingkup pekerjaan dapat mencakup struktur bangunan, infrastruktur sipil serta sistem mekanikal dan elektrikal pendukung operasional.",
    scope: [
      "Gudang dan pusat distribusi",
      "Pekerjaan struktur baja dan bangunan",
      "Area loading dan docking",
      "Instalasi mekanikal dan elektrikal",
    ],
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Dokumentasi konstruksi gudang dan struktur industri",
  },
  {
    number: "03",
    title: "Fasilitas Komersial",
    anchor: "commercial-facilities",
    subtitle: "Office & Business Environments",
    description:
      "Pekerjaan konstruksi, engineering dan interior untuk lingkungan komersial dengan memperhatikan fungsi bangunan, koordinasi sistem utilitas, kualitas penyelesaian serta kebutuhan operasional pengguna fasilitas.",
    scope: [
      "Gedung perkantoran dan komersial",
      "Fasilitas retail dan bisnis",
      "Interior fit-out dan refurbishment",
      "Koordinasi building services",
    ],
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Dokumentasi pekerjaan interior fasilitas komersial",
  },
  {
    number: "04",
    title: "Fasilitas Institusional",
    anchor: "institutional-facilities",
    subtitle: "Public & Institutional Infrastructure",
    description:
      "Mendukung kebutuhan konstruksi dan engineering pada fasilitas institusional dan publik sesuai lingkup pekerjaan yang disepakati, dengan memperhatikan spesifikasi proyek, persyaratan administrasi serta standar teknis yang berlaku.",
    scope: [
      "Fasilitas pendidikan",
      "Bangunan terkait layanan kesehatan",
      "Infrastruktur institusional",
      "Renovasi dan peningkatan sistem",
    ],
    image: "/projects/industrial-1.jpg",
    alt: "Dokumentasi pekerjaan konstruksi fasilitas institusional",
  },
];

const capabilities = [
  {
    number: "01",
    title: "General Contracting",
    description:
      "Koordinasi kontraktor utama, pengelolaan pekerjaan dan koordinasi pelaksanaan konstruksi.",
    href: "/capabilities/general-contracting",
  },
  {
    number: "02",
    title: "Civil & Structural",
    description:
      "Pekerjaan infrastruktur sipil, beton, pondasi dan struktur bangunan.",
    href: "/capabilities/civil-structural-works",
  },
  {
    number: "03",
    title: "Mechanical, Electrical & Plumbing",
    description:
      "Pekerjaan instalasi mekanikal, elektrikal dan plumbing untuk kebutuhan fasilitas.",
    href: "/capabilities/mep-engineering",
  },
  {
    number: "04",
    title: "Interior & Fit-Out",
    description:
      "Pekerjaan interior, finishing dan peningkatan fungsi ruang serta fasilitas.",
    href: "/capabilities/interior-fit-out",
  },
  {
    number: "05",
    title: "Renovation & Brownfield",
    description:
      "Modifikasi, renovasi dan peningkatan fasilitas pada bangunan eksisting.",
    href: "/capabilities/renovation-modification",
  },
];

const delivery = [
  {
    number: "01",
    title: "Engineering & Planning",
    description:
      "Memahami kebutuhan proyek, gambar teknis, spesifikasi, pembagian lingkup pekerjaan serta metode pelaksanaan.",
  },
  {
    number: "02",
    title: "Procurement & Coordination",
    description:
      "Koordinasi material, peralatan, subkontraktor, tenaga kerja dan sumber daya proyek sesuai kebutuhan pekerjaan.",
  },
  {
    number: "03",
    title: "Construction & Execution",
    description:
      "Koordinasi aktivitas lapangan, pengendalian pelaksanaan teknis, pemantauan progres konstruksi dan supervisi pekerjaan.",
  },
  {
    number: "04",
    title: "Quality & Handover",
    description:
      "Dukungan inspeksi, penyelesaian pekerjaan, dokumentasi serta proses serah terima sesuai lingkup dan kesepakatan proyek.",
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
                Solusi konstruksi dan engineering untuk
                fasilitas industri, manufaktur, pergudangan,
                logistik dan lingkungan komersial.
              </p>
            </div>

            <div className="relative border-l-2 border-emerald-600 pl-6 lg:col-span-4 lg:pb-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Fokus Kami
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                PT Bhaskara Buana Mulya menyediakan layanan
                konstruksi dan engineering melalui koordinasi
                pekerjaan, pemahaman teknis serta pengelolaan
                pelaksanaan proyek di lapangan.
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
              alt="Proyek konstruksi industri PT Bhaskara Buana Mulya"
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
                  Engineering & Construction
                </p>
              </div>

              <p className="mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Mendukung Pembangunan Fasilitas Industri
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
              Dokumentasi Proyek Industri
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.17em] text-slate-400">
              Engineering / Construction / Execution
            </p>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Keahlian Lintas Industri
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#101C2B] sm:text-4xl lg:text-[2.7rem]">
              Memahami Setiap Lingkungan Pekerjaan.
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-9 text-slate-700 sm:text-xl sm:leading-10">
              Setiap sektor industri memiliki kebutuhan
              teknis, prioritas operasional dan karakteristik
              fasilitas yang berbeda. Pelaksanaan proyek
              yang baik dimulai dari pemahaman terhadap
              kebutuhan tersebut.
            </p>

            <p className="mt-7 text-sm leading-8 text-slate-600">
              PT Bhaskara Buana Mulya menangani berbagai
              lingkup pekerjaan yang mencakup general
              contracting, konstruksi sipil dan struktural,
              instalasi mekanikal, elektrikal dan plumbing,
              serta pekerjaan interior dan fit-out.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Setiap pekerjaan dilaksanakan dengan
              mempertimbangkan lingkup kontrak, persyaratan
              engineering, kondisi lapangan serta kebutuhan
              operasional proyek.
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
                Sektor & Lingkup Pekerjaan
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
                Solusi untuk Berbagai Sektor.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-8 text-slate-600">
              Kapabilitas kami mendukung berbagai kebutuhan
              konstruksi dan engineering pada beragam
              lingkungan serta karakteristik fasilitas.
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
                      Lingkup Pekerjaan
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

      {/* CAPABILITIES */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Kapabilitas Terintegrasi
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-[-0.05em] text-[#101C2B] sm:text-5xl">
              Satu Pendekatan Terkoordinasi.
              <span className="mt-2 block text-slate-400">
                Berbagai Disiplin Pekerjaan.
              </span>
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />

            <p className="mt-7 text-sm leading-8 text-slate-600">
              Kebutuhan proyek sering kali melibatkan
              beberapa disiplin konstruksi sekaligus.
              Pendekatan contracting kami memperhatikan
              koordinasi engineering, procurement dan
              pelaksanaan pekerjaan sesuai lingkup proyek
              yang telah disepakati.
            </p>

            <Link
              href="/capabilities"
              className="group mt-9 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              Jelajahi Kapabilitas Kami
              <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {capabilities.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group grid grid-cols-[42px_1fr] gap-4 border-t border-slate-200 py-7 transition-all duration-300 hover:border-emerald-600 sm:grid-cols-[52px_1fr]"
              >
                <span className="pt-1 text-xs font-bold tracking-wider text-emerald-700">
                  {item.number}
                </span>

                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold tracking-tight text-[#101C2B] transition-colors duration-300 group-hover:text-emerald-700 sm:text-xl">
                      {item.title}
                    </h3>

                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-xl text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-emerald-700"
                    >
                      →
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-slate-500 transition-colors group-hover:text-slate-700">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
            <div className="border-t border-slate-200" />
          </div>

        </div>
      </section>

      {/* EXECUTION */}
      <section className="relative overflow-hidden bg-[#101C2B] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-[22rem] w-[22rem] rounded-full border border-white/[0.06]" />

        <div className="container-bbm relative py-20 sm:py-28 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-400">
                Project Delivery
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-[-0.045em] sm:text-5xl">
                Dari Perencanaan
                <span className="mt-2 block text-slate-400">
                  hingga Pelaksanaan.
                </span>
              </h2>

              <div className="mt-8 h-1 w-14 bg-emerald-500" />

              <p className="mt-7 text-sm leading-8 text-slate-300">
                Pendekatan pelaksanaan proyek yang
                terkoordinasi dengan memperhatikan
                kebutuhan pekerjaan, spesifikasi teknis
                serta kondisi operasional di lapangan.
              </p>

              <div className="group relative mt-10 aspect-[5/4] overflow-hidden bg-slate-800">
                <Image
                  src="/projects/factory-bekasi/industrial-3.jpg"
                  alt="Pelaksanaan pekerjaan konstruksi industri"
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent" />
                <div className="absolute bottom-5 left-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                    Pelaksanaan Proyek
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              {delivery.map((item) => (
                <div
                  key={item.number}
                  className="group grid grid-cols-[48px_1fr] gap-4 border-t border-white/15 py-8 transition-colors duration-300 hover:border-emerald-400/70 sm:grid-cols-[58px_1fr]"
                >
                  <span className="pt-1 text-sm font-bold tracking-wider text-emerald-400">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-emerald-300 sm:text-2xl">
                      {item.title}
                    </h3>

                    <p className="mt-4 max-w-xl text-sm leading-8 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="border-t border-white/15" />
            </div>

          </div>
        </div>
      </section>

      {/* PROJECT DOCUMENTATION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Pengalaman Proyek
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
              Terwujud Melalui Pelaksanaan Proyek.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-8 text-slate-600">
              Lihat dokumentasi proyek pilihan untuk
              mendapatkan gambaran lebih lanjut mengenai
              aktivitas konstruksi dan engineering kami.
            </p>

            <Link
              href="/projects"
              className="group mt-6 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              Lihat Proyek Kami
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
              alt="Dokumentasi pekerjaan engineering elektrikal"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.045]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
            <p className="absolute bottom-5 left-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Electrical Engineering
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
            <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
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
                Mari Diskusikan Proyek Anda.
              </h2>

              <p className="mt-7 max-w-xl text-sm leading-8 text-slate-300">
                Hubungi PT Bhaskara Buana Mulya untuk
                membahas kebutuhan konstruksi, engineering
                dan pengadaan industri Anda.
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
