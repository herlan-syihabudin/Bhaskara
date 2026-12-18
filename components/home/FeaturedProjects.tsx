
import Link from "next/link";
import { projects } from "@/lib/projectsData";

export default function FeaturedProjects() {
  return (
    <section className="bg-gray-50">
      <div className="container-bbm py-20 md:py-28">

        {/* HEADER */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="badge">PORTOFOLIO • PROJECT EXPERIENCE</span>

            <h2 className="mt-4">
              Pengalaman Pelaksanaan Proyek
              <span className="block">
                Industri dan Komersial
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-600">
              Berikut adalah pilihan proyek yang menggambarkan pengalaman
              PT Bhaskara Buana Mulya dalam pekerjaan konstruksi dan
              engineering. Setiap proyek memiliki lingkup pekerjaan,
              kebutuhan teknis, dan tantangan pelaksanaan yang berbeda.
            </p>
          </div>

          <Link
            href="/projects"
            className="w-fit border-b border-gray-900 pb-1 text-sm font-medium
                       text-gray-900 transition hover:opacity-70"
          >
            Lihat Semua Proyek →
          </Link>
        </div>

        {/* PROJECT GRID */}
        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              aria-label={`Lihat detail proyek ${p.title}`}
              className="card group flex flex-col p-7 transition-all duration-200
                         hover:-translate-y-1 hover:shadow-md
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-gray-900"
            >
              {/* CATEGORY */}
              <span className="text-xs font-medium uppercase tracking-widest text-gray-500">
                {p.category}
              </span>

              {/* TITLE */}
              <h3 className="mt-3 text-lg leading-snug text-gray-900">
                {p.title}
              </h3>

              {/* DESCRIPTION */}
              <p className="mt-4 text-sm leading-relaxed text-gray-700">
                {p.desc}
              </p>

              {/* PROJECT INFORMATION */}
              <div className="mt-6 border-t border-gray-200 pt-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Informasi Proyek
                </span>

                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  Detail lingkup pekerjaan, peran BBM, dan pelaksanaan
                  proyek dapat dilihat pada halaman proyek terkait.
                </p>
              </div>

              {/* CTA */}
              <div className="mt-auto flex items-center justify-between pt-7 text-sm font-semibold text-gray-900">
                <span>Lihat Detail Proyek</span>
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* FOOTNOTE */}
        <div className="mt-16 max-w-3xl border-t border-gray-200 pt-8 md:mt-20 md:pt-10">
          <p className="text-sm leading-relaxed text-gray-500">
            Informasi lebih lanjut mengenai lingkup pekerjaan, pengalaman
            pelaksanaan, dan dokumentasi proyek dapat disampaikan untuk
            kebutuhan penawaran, tender, maupun pembahasan teknis bersama
            calon klien.
          </p>
        </div>

      </div>
    </section>
  );
}
