
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Construction & Engineering Capabilities | PT Bhaskara Buana Mulya",
  description:
    "PT Bhaskara Buana Mulya menangani pekerjaan civil, structural, electrical, MEP, interior fit-out, serta renovasi fasilitas industri dan komersial.",
  alternates: {
    canonical: "/capabilities",
  },
};

const capabilities = [
  {
    number: "01",
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    desc: "Pekerjaan sipil dan struktur untuk pembangunan maupun pengembangan fasilitas. Lingkupnya mencakup persiapan lahan, pondasi, pekerjaan beton, hingga struktur baja.",
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Dokumentasi pekerjaan konstruksi bangunan industri",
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
    subtitle: "Electrical, Mechanical & Plumbing",
    desc: "Instalasi elektrikal dan sistem utilitas bangunan untuk mendukung kebutuhan operasional fasilitas, mulai dari distribusi daya hingga instalasi mekanikal dan plumbing.",
    image: "/projects/electrical-1.jpg",
    alt: "Pekerjaan instalasi elektrikal pada fasilitas industri",
    scope: [
      "Electrical Installation",
      "Lighting & Power Distribution",
      "Mechanical Systems",
      "Plumbing & Building Utilities",
    ],
  },
  {
    number: "03",
    slug: "interior-fit-out",
    title: "Interior Fit-Out",
    subtitle: "Interior dan Ruang Komersial",
    desc: "Pekerjaan interior untuk kantor, ruang operasional, dan fasilitas komersial. Pelaksanaan disesuaikan dengan fungsi ruang, kebutuhan pengguna, dan kondisi bangunan.",
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Pekerjaan interior dan penataan ruang fasilitas",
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
    title: "Renovation & Facility Improvement",
    subtitle: "Renovasi dan Pengembangan Fasilitas",
    desc: "Perbaikan dan penyesuaian bangunan maupun fasilitas eksisting. Pekerjaan direncanakan dengan mempertimbangkan kondisi lapangan, keselamatan, dan aktivitas operasional.",
    image: "/projects/factory-bekasi/industrial-3.jpg",
    alt: "Pekerjaan perbaikan dan modifikasi fasilitas industri",
    scope: [
      "Building Renovation",
      "Facility Modification",
      "Existing System Upgrade",
      "Expansion & Improvement Works",
    ],
  },
] as const;

const coordination = [
  {
    number: "01",
    title: "Pemeriksaan Awal",
    desc: "Meninjau gambar kerja, spesifikasi, kondisi lokasi, dan kebutuhan pekerjaan sebelum pelaksanaan dimulai.",
  },
  {
    number: "02",
    title: "Koordinasi Antarpekerjaan",
    desc: "Memeriksa hubungan pekerjaan sipil, struktur, dan instalasi agar tidak terjadi benturan saat pekerjaan berlangsung.",
  },
  {
    number: "03",
    title: "Pengaturan Pelaksanaan",
    desc: "Menyesuaikan urutan kerja, kebutuhan material, tenaga, dan akses lokasi dengan kondisi proyek.",
  },
  {
    number: "04",
    title: "Pemeriksaan dan Serah Terima",
    desc: "Memeriksa hasil pekerjaan dan menyiapkan dokumentasi teknis sesuai lingkup serta ketentuan serah terima.",
  },
] as const;

export default function CapabilitiesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section
        data-hero-theme="dark"
        className="relative isolate overflow-hidden bg-[#0B1320] text-white"
      >
        <div className="absolute inset-0 -z-10">
          <Image
            src="/projects/factory-bekasi/overview-knt21.jpg"
            alt="Dokumentasi fasilitas industri dan pekerjaan engineering"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1320] via-[#0B1320]/90 to-[#0B1320]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/90 via-transparent to-[#0B1320]/10" />
        </div>

        <div className="container-bbm relative py-24 md:py-32 lg:py-36">

          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Capabilities & Expertise
              </span>
            </div>

            <h1 className="mt-8 text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-[76px]">
              Construction &
              <span className="block text-emerald-400">
                Engineering
              </span>
              Capabilities
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-200 md:text-lg md:leading-9">
              Dari pekerjaan elektrikal hingga konstruksi bangunan, kami
              menangani berbagai kebutuhan proyek industri dan komersial,
              baik sebagai paket pekerjaan tersendiri maupun bagian dari
              pelaksanaan proyek yang lebih luas.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="group inline-flex min-h-13 items-center justify-center gap-4 bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Diskusikan Kebutuhan Proyek
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <a
                href="#our-capabilities"
                className="inline-flex min-h-13 items-center gap-3 border border-white/30 px-6 py-4 text-sm font-medium text-white transition duration-300 hover:border-emerald-400 hover:text-emerald-300"
              >
                Lihat Lingkup Pekerjaan
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          {/* HERO INFORMATION */}
          <div className="mt-20 grid max-w-4xl grid-cols-1 border-t border-white/20 pt-7 sm:grid-cols-3">
            <div className="border-b border-white/10 py-5 sm:border-b-0 sm:py-0 sm:pr-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Main Disciplines
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Civil, Structural & MEP
              </p>
            </div>

            <div className="border-b border-white/10 py-5 sm:border-b-0 sm:border-l sm:px-7 sm:py-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Project Approach
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Individual & Integrated Works
              </p>
            </div>

            <div className="py-5 sm:border-l sm:py-0 sm:pl-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Service Coverage
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Bekasi · Jabodetabek · Indonesia
              </p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-[3px] w-1/3 bg-emerald-500" />
      </section>


      {/* INTRODUCTION */}
      <section className="container-bbm py-20 md:py-28 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-emerald-600" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Our Approach
              </span>
            </div>

            <h2 className="mt-6 max-w-lg text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#0B1320] md:text-4xl lg:text-[42px]">
              Pekerjaan Berbeda,
              <span className="block text-slate-400">
                Tetap dalam Satu Koordinasi.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7 lg:pt-8">
            <p className="text-lg leading-9 text-slate-800">
              Dalam satu proyek, pekerjaan sipil, struktur, dan instalasi
              sering berjalan beriringan. Perubahan pada satu bagian dapat
              memengaruhi pekerjaan lainnya.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600 md:text-base">
              Kami memperhatikan hubungan antarpekerjaan sejak tahap
              persiapan, mulai dari pemeriksaan gambar dan kebutuhan material
              hingga pengaturan pekerjaan di lapangan. BBM dapat menangani
              paket pekerjaan tertentu maupun berkoordinasi dengan pihak lain
              sesuai kebutuhan proyek.
            </p>

            <div className="mt-9 border-l-2 border-emerald-600 pl-5">
              <p className="text-sm font-medium leading-7 text-[#0B1320]">
                Setiap lingkup pekerjaan disesuaikan dengan kebutuhan proyek,
                kondisi lokasi, dan spesifikasi yang telah disepakati.
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* CAPABILITIES */}
      <section
        id="our-capabilities"
        className="scroll-mt-20 border-y border-slate-200 bg-[#F7F8FA] py-20 md:py-28"
      >
        <div className="container-bbm">

          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Areas of Expertise
                </span>
              </div>

              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-[#0B1320] md:text-5xl">
                What We Do.
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pl-8">
              <p className="max-w-lg text-sm leading-8 text-slate-600 md:text-base">
                Lingkup pekerjaan kami mencakup empat bidang utama untuk
                pembangunan, pengembangan, dan perbaikan fasilitas industri
                maupun komersial.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {capabilities.map((cap) => (
              <article
                key={cap.slug}
                className="group flex flex-col overflow-hidden border border-slate-200 bg-white transition duration-300 hover:border-emerald-600/70 hover:shadow-[0_14px_45px_rgba(15,23,42,0.07)]"
              >

                {/* IMAGE */}
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                  <Image
                    src={cap.image}
                    alt={cap.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/55 via-transparent to-transparent" />

                  <div className="absolute left-5 top-5 border border-white/30 bg-[#0B1320]/75 px-3.5 py-2 backdrop-blur-sm">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-white">
                      DISCIPLINE / {cap.number}
                    </span>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="flex flex-1 flex-col p-7 md:p-9">

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                          {cap.subtitle}
                        </p>

                        <h3 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-[-0.035em] text-[#0B1320] md:text-[28px]">
                          {cap.title}
                        </h3>
                      </div>

                      <span
                        aria-hidden="true"
                        className="shrink-0 font-mono text-xl text-slate-300 transition-colors duration-300 group-hover:text-emerald-600"
                      >
                        {cap.number}
                      </span>
                    </div>

                    <p className="mt-5 max-w-xl text-sm leading-8 text-slate-600">
                      {cap.desc}
                    </p>

                    <div className="mt-8 border-t border-slate-200 pt-6">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-500">
                        Scope of Work
                      </p>

                      <ul className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                        {cap.scope.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-xs leading-6 text-slate-700"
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

                  <div className="mt-9 border-t border-slate-100 pt-6">
                    <Link
                      href={`/capabilities/${cap.slug}`}
                      className="group/link inline-flex w-fit items-center gap-3 text-sm font-semibold text-[#0B1320] transition-colors duration-300 hover:text-emerald-700"
                    >
                      Explore Capability
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover/link:translate-x-1"
                      >
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>


      {/* COORDINATION */}
      <section className="container-bbm py-20 md:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-emerald-600" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Project Coordination
              </span>
            </div>

            <h2 className="mt-6 max-w-lg text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#0B1320] md:text-4xl lg:text-[42px]">
              Perencanaan yang Baik Dimulai Sebelum Pekerjaan Berjalan.
            </h2>

            <p className="mt-7 max-w-md text-sm leading-8 text-slate-600 md:text-base">
              Persiapan dan koordinasi menjadi bagian penting dalam
              pelaksanaan proyek. Kami memperhatikan gambar kerja, kebutuhan
              material, urutan pekerjaan, serta kondisi aktual di lokasi.
            </p>

            <Link
              href="/services"
              className="group mt-9 inline-flex items-center gap-3 border-b border-[#0B1320] pb-2.5 text-sm font-semibold text-[#0B1320] transition-colors duration-300 hover:border-emerald-600 hover:text-emerald-700"
            >
              Lihat Layanan Kami
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {coordination.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-[42px_1fr] gap-5 border-t border-slate-200 py-7 sm:grid-cols-[54px_1fr] sm:gap-6"
              >
                <span className="pt-1 font-mono text-xs font-semibold tracking-wider text-emerald-700">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#0B1320] sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}

            <div className="border-t border-slate-200" />
          </div>
        </div>
      </section>


      {/* PROJECT REFERENCES */}
      <section className="border-y border-slate-200 bg-[#F7F8FA] py-20 md:py-28">
        <div className="container-bbm">

          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Project Documentation
                </span>
              </div>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#0B1320] md:text-5xl">
                Pekerjaan Kami di Lapangan.
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pl-8">
              <p className="text-sm leading-8 text-slate-600">
                Beberapa dokumentasi pekerjaan yang memperlihatkan
                lingkungan dan jenis fasilitas tempat pekerjaan dilaksanakan.
              </p>

              <Link
                href="/projects"
                className="group mt-6 inline-flex items-center gap-3 border-b border-[#0B1320] pb-2.5 text-sm font-semibold text-[#0B1320] transition-colors duration-300 hover:border-emerald-600 hover:text-emerald-700"
              >
                Lihat Portofolio Proyek
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">

            {/* PROJECT IMAGE 1 */}
            <div className="group">
              <div className="relative aspect-[5/3] overflow-hidden bg-slate-200">
                <Image
                  src="/projects/factory-bekasi/industrial-3.jpg"
                  alt="Dokumentasi pekerjaan pada fasilitas industri eksisting"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/55 via-transparent to-transparent opacity-80" />
              </div>

              <div className="mt-5 flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-700">
                    Industrial Facility
                  </p>

                  <h3 className="mt-2 text-base font-semibold text-[#0B1320]">
                    Site & Facility Works
                  </h3>
                </div>

                <span className="font-mono text-xs text-slate-400">
                  01 /
                </span>
              </div>
            </div>

            {/* PROJECT IMAGE 2 */}
            <div className="group">
              <div className="relative aspect-[5/3] overflow-hidden bg-slate-200">
                <Image
                  src="/projects/factory-bekasi/office-1.jpg"
                  alt="Dokumentasi ruang kerja dan fasilitas interior"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/55 via-transparent to-transparent opacity-80" />
              </div>

              <div className="mt-5 flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-700">
                    Commercial Facility
                  </p>

                  <h3 className="mt-2 text-base font-semibold text-[#0B1320]">
                    Interior & Facility Improvement
                  </h3>
                </div>

                <span className="font-mono text-xs text-slate-400">
                  02 /
                </span>
              </div>
            </div>
          </div>

          <p className="mt-6 max-w-2xl text-xs leading-6 text-slate-500">
            Dokumentasi proyek ditampilkan dengan memperhatikan ketentuan
            kerahasiaan dan persetujuan pemilik fasilitas.
          </p>
        </div>
      </section>


      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-[#0B1320] text-white">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-400 via-emerald-500/40 to-transparent"
        />

        <div className="container-bbm relative py-20 md:py-28">

          <div className="flex flex-col justify-between gap-10 border border-white/10 bg-[#101C2B]/90 p-7 sm:p-10 md:flex-row md:items-end md:p-14">

            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-emerald-400" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  Project Enquiries
                </span>
              </div>

              <h2 className="mt-7 text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-white md:text-5xl">
                Ada Pekerjaan yang Perlu Ditangani?
                <span className="mt-2 block text-slate-400">
                  Mari Bahas Kebutuhan Proyeknya.
                </span>
              </h2>

              <p className="mt-7 max-w-xl text-sm leading-8 text-slate-300 md:text-base">
                Sampaikan kebutuhan pekerjaan, gambar, atau BOQ yang tersedia.
                Tim BBM akan membantu meninjau lingkup pekerjaan dan kebutuhan
                pelaksanaannya.
              </p>
            </div>

            <Link
              href="/contact"
              className="group inline-flex min-h-14 w-fit shrink-0 items-center gap-4 bg-emerald-600 px-8 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Hubungi Tim Kami
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>

          {/* FOOTER SIGNATURE */}
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:flex-row sm:items-center">

            <p>
              PT Bhaskara Buana Mulya
              <span className="mx-3 text-emerald-400">/</span>
              Engineering & Construction
            </p>

            <p className="font-mono text-slate-500">
              Bekasi · Indonesia
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
