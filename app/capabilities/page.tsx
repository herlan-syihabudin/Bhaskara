import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Construction & Engineering Capabilities | PT Bhaskara Buana Mulya",
  description:
    "Explore PT Bhaskara Buana Mulya's technical capabilities in civil and structural works, MEP engineering, interior fit-out, and industrial facility renovation.",
  alternates: {
    canonical: "/capabilities",
  },
};

const capabilities = [
  {
    number: "01",
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Civil Engineering & Construction",
    desc: "Pekerjaan sipil dan struktural yang mencakup persiapan lahan, pondasi, pekerjaan beton, struktur baja, serta elemen konstruksi pendukung fasilitas industri dan komersial.",
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Pekerjaan konstruksi sipil dan struktur bangunan industri",
    scope: [
      "Earthworks & Site Preparation",
      "Foundation & Concrete Works",
      "Structural Steel Works",
      "Building & Infrastructure Works",
    ],
  },
  {
    number: "02",
    slug: "mep-engineering",
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    desc: "Pekerjaan instalasi mekanikal, elektrikal dan plumbing untuk mendukung kebutuhan utilitas bangunan, infrastruktur teknis, serta operasional fasilitas.",
    image: "/projects/electrical-1.jpg",
    alt: "Pekerjaan instalasi elektrikal dan engineering",
    scope: [
      "Electrical Installation",
      "Mechanical Systems",
      "Plumbing Installation",
      "Building Utility Systems",
    ],
  },
  {
    number: "03",
    slug: "interior-fit-out",
    title: "Interior Fit-Out",
    subtitle: "Interior & Facility Improvement",
    desc: "Pekerjaan penataan dan penyelesaian interior yang mencakup penyesuaian ruang, partisi, finishing, serta elemen pendukung untuk lingkungan kerja dan fasilitas komersial.",
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Pekerjaan interior dan fit-out fasilitas komersial",
    scope: [
      "Interior Construction",
      "Partition & Ceiling Works",
      "Flooring & Finishing",
      "Space Improvement",
    ],
  },
  {
    number: "04",
    slug: "renovation-modification",
    title: "Renovation & Brownfield Works",
    subtitle: "Modification & Facility Upgrade",
    desc: "Pekerjaan renovasi, modifikasi dan peningkatan fasilitas eksisting dengan mempertimbangkan kondisi aktual bangunan, batasan teknis serta kebutuhan penggunaan fasilitas.",
    image: "/projects/factory-bekasi/industrial-3.jpg",
    alt: "Pekerjaan renovasi dan modifikasi fasilitas industri",
    scope: [
      "Building Renovation",
      "Facility Modification",
      "Existing System Upgrade",
      "Expansion & Improvement Works",
    ],
  },
];

const coordination = [
  {
    number: "01",
    title: "Technical Interface",
    desc: "Memperhatikan keterkaitan antar-disiplin pekerjaan agar kebutuhan sipil, struktural, mekanikal dan elektrikal dapat dikoordinasikan sesuai gambar serta persyaratan teknis.",
  },
  {
    number: "02",
    title: "Drawing & Specification Alignment",
    desc: "Mengacu pada gambar kerja, spesifikasi teknis dan kebutuhan proyek untuk menjaga kesesuaian antar-komponen pekerjaan.",
  },
  {
    number: "03",
    title: "Site Coordination",
    desc: "Memperhatikan kondisi lapangan, urutan pekerjaan, akses instalasi dan keterkaitan aktivitas antar-disiplin selama pelaksanaan.",
  },
  {
    number: "04",
    title: "Technical Integration",
    desc: "Memastikan elemen pekerjaan yang saling berkaitan dapat dipertimbangkan secara menyeluruh sesuai lingkup dan persyaratan proyek.",
  },
];

export default function CapabilitiesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section
  data-hero-theme="dark"
  className="relative overflow-hidden bg-[#101C2B] text-white"
>
        <div className="absolute inset-0">
          <Image
            src="/projects/factory-bekasi/overview-knt21.jpg"
            alt="Dokumentasi proyek konstruksi dan engineering industri"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-30"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#101C2B] via-[#101C2B]/90 to-[#101C2B]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/80 via-transparent to-transparent" />
        </div>

        <div className="container-bbm relative z-10 py-28 md:py-36">

          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />

              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Technical Capabilities
              </span>
            </div>

            <h1 className="mt-8 text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-white md:text-6xl lg:text-7xl">
              Construction &
              <span className="block text-emerald-400">
                Engineering
              </span>
              Capabilities
            </h1>

            <p className="mt-8 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
              Technical capabilities across civil,
              structural, mechanical, electrical and
              interior construction disciplines.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">
              PT Bhaskara Buana Mulya mendukung berbagai
              kebutuhan pekerjaan konstruksi dan engineering
              melalui kompetensi teknis lintas disiplin,
              disesuaikan dengan lingkup serta persyaratan
              masing-masing proyek.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/contact"
                className="inline-flex items-center gap-4 bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Discuss Your Project
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                href="#our-capabilities"
                className="text-sm font-medium text-white transition hover:text-emerald-400"
              >
                Explore Capabilities ↓
              </Link>
            </div>
          </div>

          <div className="mt-20 grid max-w-3xl grid-cols-2 gap-8 border-t border-white/20 pt-7 md:grid-cols-3">

            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Core Disciplines
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Civil & MEP
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Technical Scope
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Multi-Discipline
              </p>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Project Focus
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Industrial & Commercial
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-24 md:py-32">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Technical Expertise
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#101C2B] md:text-4xl">
              Multiple Disciplines.
              <span className="block text-slate-400">
                One Technical Perspective.
              </span>
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />
          </div>

          <div className="lg:col-span-7">

            <p className="text-lg leading-9 text-slate-700">
              Setiap pekerjaan konstruksi memiliki
              persyaratan teknis dan karakteristik
              pelaksanaan yang berbeda. Pemahaman terhadap
              masing-masing disiplin menjadi bagian penting
              dalam menghasilkan pekerjaan yang sesuai
              dengan kebutuhan fasilitas.
            </p>

            <p className="mt-7 text-sm leading-8 text-slate-600">
              PT Bhaskara Buana Mulya memiliki cakupan
              pekerjaan yang meliputi konstruksi sipil
              dan struktural, instalasi mekanikal dan
              elektrikal, interior fit-out, serta renovasi
              dan modifikasi fasilitas.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Kompetensi tersebut dapat diterapkan pada
              pekerjaan dengan satu disiplin tertentu
              maupun kebutuhan proyek yang melibatkan
              beberapa disiplin pekerjaan secara bersamaan,
              sesuai ruang lingkup dan persyaratan kontrak.
            </p>

          </div>
        </div>
      </section>

      {/* CORE TECHNICAL CAPABILITIES */}
      <section
        id="our-capabilities"
        className="scroll-mt-24 border-y border-slate-300 bg-slate-50 py-24 md:py-28"
      >
        <div className="container-bbm">

          <div className="mb-14 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Core Technical Capabilities
              </span>

              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-[#101C2B] md:text-5xl">
                Our Technical Expertise.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-8 text-slate-600">
              Cakupan disiplin pekerjaan konstruksi
              dan engineering untuk mendukung kebutuhan
              pembangunan, pengembangan serta peningkatan
              fasilitas.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {capabilities.map((cap) => (
              <article
                key={cap.slug}
                className="group overflow-hidden border border-slate-300 bg-white transition duration-500 hover:border-emerald-600 hover:shadow-xl"
              >

                {/* IMAGE */}
                <div className="group/image relative aspect-[16/9] overflow-hidden bg-slate-200">

                  <Image
                    src={cap.image}
                    alt={cap.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/65 via-transparent to-transparent" />

                  <div className="absolute left-6 top-6 border border-white/40 bg-[#101C2B]/40 px-4 py-3 backdrop-blur-sm">
                    <span className="text-[11px] font-bold tracking-[0.16em] text-white">
                      CAPABILITY / {cap.number}
                    </span>
                  </div>

                </div>

                {/* CONTENT */}
                <div className="p-7 md:p-9">

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600">
                        {cap.subtitle}
                      </p>

                      <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.035em] text-[#101C2B] md:text-3xl">
                        {cap.title}
                      </h3>
                    </div>

                    <span className="shrink-0 text-2xl font-light text-slate-300 transition-colors group-hover:text-emerald-600">
                      {cap.number}
                    </span>
                  </div>

                  <p className="mt-6 text-sm leading-8 text-slate-600">
                    {cap.desc}
                  </p>

                  <div className="mt-8 border-t border-slate-300 pt-6">

                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
                      Scope of Work
                    </p>

                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {cap.scope.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-xs leading-6 text-slate-600"
                        >
                          <span className="mt-[8px] h-1.5 w-1.5 shrink-0 bg-emerald-600" />
                          {item}
                        </li>
                      ))}
                    </ul>

                  </div>

                  <Link
                    href={`/capabilities/${cap.slug}`}
                    className="group/link mt-8 inline-flex items-center border-b border-[#101C2B] pb-2 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-600"
                  >
                    Explore Capability
                    <span className="ml-5 transition-transform duration-300 group-hover/link:translate-x-1">
                      →
                    </span>
                  </Link>

                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* MULTIDISCIPLINARY COORDINATION */}
      <section className="container-bbm py-24 md:py-32">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">

            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Multidisciplinary Coordination
            </span>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#101C2B] md:text-5xl">
              Connecting Technical Disciplines.
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />

            <p className="mt-7 text-sm leading-8 text-slate-600">
              Pekerjaan konstruksi sering kali melibatkan
              hubungan teknis antara beberapa disiplin.
              Koordinasi diperlukan untuk memperhatikan
              kesesuaian desain, kebutuhan instalasi,
              kondisi lapangan dan keterkaitan antar
              elemen pekerjaan.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Pendekatan koordinasi teknis BBM disesuaikan
              dengan kompleksitas, pembagian tanggung jawab
              dan lingkup pekerjaan masing-masing proyek.
            </p>

            <Link
              href="/services"
              className="group mt-9 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-600"
            >
              Explore Our Services
              <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

          <div className="lg:col-span-6 lg:col-start-7">

            {coordination.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-[45px_1fr] gap-4 border-t border-slate-300 py-7 sm:grid-cols-[55px_1fr]"
              >

                <span className="pt-1 text-xs font-bold tracking-wider text-emerald-600">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#101C2B] sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-8 text-slate-500">
                    {item.desc}
                  </p>
                </div>

              </div>
            ))}

            <div className="border-t border-slate-300" />

          </div>

        </div>
      </section>

      {/* PROJECT REFERENCES */}
      <section className="border-y border-slate-300 bg-slate-50 py-24 md:py-28">

        <div className="container-bbm">

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-7">

              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Project References
              </span>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#101C2B] md:text-5xl">
                Technical Work in Practice.
              </h2>

            </div>

            <div className="lg:col-span-5">

              <p className="text-sm leading-8 text-slate-600">
                Dokumentasi pekerjaan memberikan gambaran
                mengenai penerapan kompetensi konstruksi
                dan engineering dalam aktivitas proyek BBM.
              </p>

              <Link
                href="/projects"
                className="group mt-6 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-600"
              >
                Explore Project Portfolio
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
                alt="Dokumentasi pekerjaan engineering dan instalasi elektrikal"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/60 to-transparent" />

              <p className="absolute bottom-6 left-6 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                Electrical Works
              </p>

            </div>

            <div className="group relative aspect-[5/3] overflow-hidden bg-slate-200">

              <Image
                src="/projects/factory-bekasi/industrial-2.jpg"
                alt="Dokumentasi pekerjaan konstruksi sipil dan struktur industri"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/60 to-transparent" />

              <p className="absolute bottom-6 left-6 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                Civil & Structural Works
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

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#0B1724] text-white">

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="container-bbm relative py-24 md:py-28">

          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">

            <div className="max-w-2xl">

              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-emerald-400" />

                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                  Start a Conversation
                </span>
              </div>

              <h2 className="mt-7 text-3xl font-semibold leading-tight tracking-[-0.045em] text-white md:text-5xl">
                Let&apos;s Discuss Your
                <span className="block text-slate-400">
                  Technical Requirements.
                </span>
              </h2>

              <p className="mt-7 max-w-xl text-sm leading-8 text-slate-300">
                Diskusikan kebutuhan konstruksi dan
                engineering fasilitas Anda bersama
                PT Bhaskara Buana Mulya.
              </p>

            </div>

            <Link
              href="/contact"
              className="inline-flex w-fit shrink-0 items-center gap-5 bg-emerald-600 px-8 py-5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              Discuss Your Project
              <span aria-hidden="true">↗</span>
            </Link>

          </div>

          <div className="mt-20 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 sm:flex-row sm:items-center">

            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              PT Bhaskara Buana Mulya
              <span className="mx-3 text-emerald-400">/</span>
              Engineering & Construction
            </p>

            <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">
              Bekasi, Indonesia
            </p>

          </div>

        </div>
      </section>

    </main>
  );
}
