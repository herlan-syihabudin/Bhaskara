
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { projects } from "@/lib/projectsData";

/* =================================
   SEO METADATA
================================= */

export const metadata: Metadata = {
  title: "Selected Projects | PT Bhaskara Buana Mulya",
  description:
    "Explore selected industrial, commercial, civil, structural, and MEP projects by PT Bhaskara Buana Mulya.",
  keywords: [
    "industrial construction projects",
    "general contractor project portfolio",
    "industrial contractor Indonesia",
    "civil and structural projects",
    "MEP engineering projects",
    "Main Contractor Indonesia",
    "PT Bhaskara Buana Mulya",
  ],
  openGraph: {
    title: "Selected Projects | PT Bhaskara Buana Mulya",
    description:
      "Selected construction and engineering project experience by PT Bhaskara Buana Mulya.",
    type: "website",
    locale: "id_ID",
  },
};

/* =================================
   PAGE
================================= */

export default function ProjectsPage() {
  const featuredProject = projects[0];
  const remainingProjects = projects.slice(1);

  return (
    <main className="bg-white">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#101b27] text-white">
        {featuredProject?.images?.[0]?.src && (
          <div className="absolute inset-0">
            <Image
              src={featuredProject.images[0].src}
              alt={
                featuredProject.images[0].alt ||
                `${featuredProject.title} - PT Bhaskara Buana Mulya`
              }
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-35"
            />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[#101b27] via-[#101b27]/85 to-[#101b27]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101b27]/80 via-transparent to-transparent" />

        <div className="container-bbm relative z-10 py-28 md:py-36">
          <div className="max-w-4xl">

            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Projects / Portofolio
              </span>
            </div>

            <h1 className="mt-8 text-4xl font-semibold leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
              Selected Project
              <span className="block text-emerald-400">
                Experience.
              </span>
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-300">
              Industrial & Commercial Construction Works
              delivered through coordinated engineering,
              construction management, and project execution.
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-400">
              PT Bhaskara Buana Mulya melaksanakan pekerjaan
              konstruksi dan engineering untuk berbagai kebutuhan
              industri dan komersial, dengan peran sebagai
              Main Contractor sesuai ruang lingkup pekerjaan.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="#project-portfolio"
                className="inline-flex items-center gap-4 bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Explore Projects
                <span aria-hidden="true">↓</span>
              </Link>

              <Link
                href="/contact"
                className="text-sm font-medium text-white transition hover:text-emerald-300"
              >
                Discuss Your Project ↗
              </Link>
            </div>
          </div>

          <div className="mt-20 grid max-w-3xl grid-cols-2 gap-8 border-t border-white/20 pt-7 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Project Portfolio
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Selected Experience
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Sector
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Industrial & Commercial
              </p>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Project Role
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Main Contractor
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-24 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Our Experience
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              Construction Experience
              <span className="block text-slate-400">
                Across Project Disciplines.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-lg leading-8 text-slate-700">
              PT Bhaskara Buana Mulya melaksanakan pekerjaan
              konstruksi dan engineering untuk mendukung
              kebutuhan pembangunan serta pengembangan
              fasilitas industri dan komersial.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Portofolio berikut menampilkan pilihan pengalaman
              pelaksanaan proyek yang mencakup Civil & Structural
              Works, Mechanical, Electrical & Plumbing (MEP),
              serta pekerjaan interior dan fasilitas pendukung.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECT */}
      {featuredProject && (
        <section className="container-bbm pb-24">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Project Highlight
              </span>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900 md:text-3xl">
                Featured Project
              </h2>
            </div>

            <span className="hidden text-xs font-medium uppercase tracking-widest text-slate-400 sm:block">
              Selected Experience / 01
            </span>
          </div>

          <Link
            href={`/projects/${featuredProject.slug}`}
            className="group grid overflow-hidden bg-[#142331] text-white lg:grid-cols-2"
          >
            <div className="relative min-h-[300px] overflow-hidden bg-slate-200 md:min-h-[440px]">
              {featuredProject.images?.[0]?.src && (
                <Image
                  src={featuredProject.images[0].src}
                  alt={
                    featuredProject.images[0].alt ||
                    `${featuredProject.title} - Project Image`
                  }
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>

            <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                {featuredProject.category}
              </span>

              <h3 className="mt-6 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                {featuredProject.title}
              </h3>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span>{featuredProject.role}</span>
                {featuredProject.year && (
                  <>
                    <span>•</span>
                    <span>{featuredProject.year}</span>
                  </>
                )}
              </div>

              <p className="mt-7 text-sm leading-8 text-slate-300">
                {featuredProject.desc}
              </p>

              <div className="mt-10 flex items-center gap-4 border-t border-white/20 pt-7">
                <span className="text-sm font-semibold">
                  Explore Project
                </span>
                <span className="text-xl transition-transform group-hover:translate-x-2">
                  →
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* PROJECT PORTFOLIO */}
      <section id="project-portfolio" className="bg-[#f4f6f5] py-24 md:py-28">
        <div className="container-bbm">

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Project Portfolio
              </span>

              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                Selected Project Works
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-600">
                Pilihan dokumentasi proyek dan pengalaman
                pelaksanaan pekerjaan BBM pada berbagai
                kebutuhan konstruksi dan engineering.
              </p>
            </div>

            <span className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
              Project Documentation
            </span>
          </div>

          {remainingProjects.length > 0 ? (
            <div className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {remainingProjects.map((p, index) => (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  aria-label={`Lihat proyek ${p.title}`}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                    {p.images?.[0]?.src && (
                      <Image
                        src={p.images[0].src}
                        alt={
                          p.images[0].alt ||
                          `${p.title} - PT Bhaskara Buana Mulya`
                        }
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-70" />

                    <span className="absolute left-4 top-4 bg-white/95 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-800">
                      {p.category}
                    </span>

                    <span className="absolute bottom-4 right-5 text-3xl font-light text-white/80">
                      {String(index + 2).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col pt-6">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                      <span>{p.role}</span>

                      {p.year && (
                        <>
                          <span className="text-slate-300">/</span>
                          <span>{p.year}</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-semibold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700">
                      {p.title}
                    </h3>

                    <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                      {p.desc}
                    </p>

                    <div className="mt-7 flex items-center justify-between border-t border-slate-200 pt-5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                        View Project
                      </span>

                      <span className="text-lg text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700">
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-12 border border-slate-200 bg-white p-8">
              <p className="text-sm text-slate-600">
                Project portfolio lainnya akan ditampilkan di sini.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* PROJECT EXECUTION */}
      <section className="bg-[#101b27] py-24 text-white md:py-28">
        <div className="container-bbm">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Project Execution
              </span>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                A Coordinated Approach
                <span className="block text-slate-400">
                  to Project Delivery.
                </span>
              </h2>

              <p className="mt-7 text-sm leading-8 text-slate-300">
                Dalam pelaksanaan proyek, BBM mengutamakan
                kejelasan scope pekerjaan, koordinasi engineering,
                perencanaan sumber daya, pengadaan material,
                serta pengawasan pekerjaan di lapangan.
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-400">
                Setiap pekerjaan dilaksanakan berdasarkan
                kebutuhan teknis, spesifikasi, kondisi lapangan,
                dan ketentuan kontrak yang disepakati bersama
                pemberi kerja.
              </p>

              <Link
                href="/capabilities"
                className="mt-9 inline-flex items-center gap-3 border-b border-emerald-400 pb-2 text-sm font-medium text-white transition hover:text-emerald-300"
              >
                Explore Our Capabilities
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="border-t border-white/20">
                {[
                  {
                    number: "01",
                    title: "Project Planning",
                    desc: "Klarifikasi lingkup pekerjaan, kebutuhan teknis, jadwal, dan sumber daya proyek.",
                  },
                  {
                    number: "02",
                    title: "Engineering Coordination",
                    desc: "Koordinasi gambar, spesifikasi, metode kerja, dan kebutuhan antarbidang.",
                  },
                  {
                    number: "03",
                    title: "Procurement & Resources",
                    desc: "Koordinasi pengadaan material, peralatan, tenaga kerja, dan subcontractor.",
                  },
                  {
                    number: "04",
                    title: "Site Execution",
                    desc: "Koordinasi pelaksanaan pekerjaan, pemantauan progres, serta pengawasan lapangan.",
                  },
                  {
                    number: "05",
                    title: "Quality & Handover",
                    desc: "Pemeriksaan hasil pekerjaan, dokumentasi, dan serah terima sesuai lingkup kontrak.",
                  },
                ].map((item) => (
                  <div
                    key={item.number}
                    className="grid gap-4 border-b border-white/20 py-7 sm:grid-cols-[70px_1fr]"
                  >
                    <span className="text-sm font-semibold tracking-wider text-emerald-400">
                      {item.number}
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-2 max-w-xl text-sm leading-7 text-slate-400">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONFIDENTIALITY */}
      <section className="container-bbm py-16 md:py-20">
        <div className="flex gap-5 border-l-2 border-emerald-600 pl-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Project Confidentiality
            </span>

            <p className="mt-4 max-w-3xl text-xs leading-7 text-slate-500">
              Informasi proyek ditampilkan secara umum dengan
              memperhatikan kerahasiaan data dan ketentuan
              Non-Disclosure Agreement (NDA), apabila berlaku.
              Informasi lebih lanjut dapat dibahas dalam proses
              tender atau komunikasi resmi dengan calon pemberi kerja.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#eaf0ed]">
        <div className="container-bbm py-20 md:py-24">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Start a Conversation
              </span>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-5xl">
                Discuss Your Next
                <span className="block text-slate-500">
                  Project with BBM.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-600">
                Memiliki kebutuhan konstruksi atau engineering?
                Hubungi tim PT Bhaskara Buana Mulya untuk
                mendiskusikan kebutuhan teknis dan ruang
                lingkup proyek Anda.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex w-fit shrink-0 items-center gap-5 bg-[#142331] px-8 py-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Konsultasikan Proyek Anda
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
