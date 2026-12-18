
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { projects } from "@/lib/projectsData";

/* ===============================
   SEO METADATA
================================ */
export const metadata: Metadata = {
  title: "Selected Projects | PT Bhaskara Buana Mulya",
  description:
    "Explore selected industrial, commercial, civil, structural, and MEP projects executed by PT Bhaskara Buana Mulya as Main Contractor.",
  keywords: [
    "industrial construction projects",
    "general contractor project portfolio",
    "industrial contractor Indonesia",
    "civil and structural projects",
    "MEP engineering projects",
    "Main Contractor Indonesia",
    "PT Bhaskara Buana Mulya",
  ],
};

/* ===============================
   PAGE
================================ */
export default function ProjectsPage() {
  return (
    <section className="bg-white">
      <div className="container-bbm py-20 lg:py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            PROJECTS • PORTOFOLIO
          </span>

          <h1 className="mt-6">
            Selected Project Experience
            <span className="block">
              Industrial & Commercial Works
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-gray-800">
            PT Bhaskara Buana Mulya melaksanakan pekerjaan
            konstruksi dan engineering untuk berbagai kebutuhan
            industri dan komersial, dengan peran sebagai
            Main Contractor sesuai ruang lingkup pekerjaan.
          </p>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600">
            Portofolio berikut menampilkan pilihan pengalaman
            pelaksanaan proyek yang mencakup Civil & Structural
            Works, Mechanical, Electrical & Plumbing (MEP),
            serta pekerjaan interior dan fasilitas pendukung.
          </p>
        </div>

        {/* PROJECT GRID */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              aria-label={`Lihat proyek ${p.title}`}
              className="group flex h-full flex-col overflow-hidden
                         rounded-2xl border border-gray-200
                         transition duration-300 hover:shadow-lg"
            >
              {/* IMAGE */}
              <div className="relative h-56 overflow-hidden bg-gray-100">
                {p.images?.[0] && (
                  <Image
                    src={p.images[0].src}
                    alt={
                      p.images[0].alt ||
                      `${p.title} - PT Bhaskara Buana Mulya`
                    }
                    fill
                    sizes="(max-width: 640px) 100vw,
                           (max-width: 1024px) 50vw,
                           33vw"
                    className="object-cover transition-transform
                               duration-500 group-hover:scale-105"
                  />
                )}

                <div
                  className="absolute inset-0 bg-gradient-to-t
                             from-black/40 via-black/5 to-transparent"
                />

                <span className="absolute left-4 top-4 rounded-full
                                 bg-white/90 px-3 py-1 text-xs
                                 font-medium text-gray-800">
                  {p.category}
                </span>
              </div>

              {/* CONTENT */}
              <div className="flex flex-1 flex-col p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase
                                   tracking-wider text-gray-500">
                    {p.role}
                  </span>

                  {p.year && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-500">
                        {p.year}
                      </span>
                    </>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-semibold text-gray-900
                               transition-colors group-hover:text-gray-600">
                  {p.title}
                </h2>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-600">
                  {p.desc}
                </p>

                <div className="mt-7 flex items-center justify-between
                                border-t border-gray-100 pt-5">
                  <span className="text-sm font-medium text-gray-900">
                    Lihat Detail Proyek
                  </span>

                  <span
                    aria-hidden="true"
                    className="text-lg text-gray-700 transition-transform
                               group-hover:translate-x-1"
                  >
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* PROJECT APPROACH */}
        <div className="mt-24 max-w-4xl border-t border-gray-200 pt-12">
          <span className="text-xs font-semibold uppercase
                           tracking-widest text-gray-500">
            PROJECT EXECUTION
          </span>

          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            Pendekatan Pelaksanaan Proyek
          </h2>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">
            Dalam pelaksanaan proyek, BBM mengutamakan kejelasan
            scope pekerjaan, koordinasi engineering, perencanaan
            sumber daya, pengadaan material, serta pengawasan
            pekerjaan di lapangan.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Setiap pekerjaan dilaksanakan berdasarkan kebutuhan
            teknis, spesifikasi, kondisi lapangan, dan ketentuan
            kontrak yang disepakati bersama pemberi kerja.
          </p>
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-2xl bg-gray-50 p-8 sm:p-10">
          <h2 className="text-xl font-semibold text-gray-900">
            Discuss Your Next Project
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600">
            Memiliki kebutuhan konstruksi atau engineering?
            Hubungi tim PT Bhaskara Buana Mulya untuk mendiskusikan
            kebutuhan teknis dan ruang lingkup proyek Anda.
          </p>

          <Link
            href="/contact"
            className="btn-primary mt-6 inline-flex px-8 py-4"
          >
            Konsultasikan Proyek Anda
          </Link>
        </div>

        {/* CONFIDENTIALITY */}
        <div className="mt-12 max-w-3xl">
          <p className="text-xs leading-relaxed text-gray-500">
            Informasi proyek ditampilkan secara umum dengan
            memperhatikan kerahasiaan data dan ketentuan
            Non-Disclosure Agreement (NDA), apabila berlaku.
            Informasi lebih lanjut dapat dibahas dalam proses
            tender atau komunikasi resmi dengan calon pemberi kerja.
          </p>
        </div>

      </div>
    </section>
  );
}
