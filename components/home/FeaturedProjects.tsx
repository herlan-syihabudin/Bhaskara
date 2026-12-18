
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/projectsData";

export default function FeaturedProjects() {
  const featured = projects[0];
  const supporting = projects.slice(1, 3);

  if (!featured) return null;

  return (
    <section className="relative overflow-hidden bg-slate-50">
      <div className="container-bbm py-20 sm:py-24 lg:py-28">

        {/* SECTION HEADER */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              <span className="h-px w-8 bg-emerald-600" />
              Project Experience
            </span>

            <h2 className="mt-6 max-w-3xl text-3xl font-medium leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Pengalaman Pelaksanaan Proyek
              <span className="block text-emerald-600">
                Industri dan Komersial
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Dokumentasi pilihan proyek PT Bhaskara Buana Mulya
              dalam pekerjaan konstruksi dan engineering, mencakup
              fasilitas industri, pekerjaan interior, serta sistem
              kelistrikan.
            </p>
          </div>

          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Link
              href="/projects"
              className="group inline-flex w-fit items-center gap-3 border-b border-slate-900 pb-2 text-sm font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-600"
            >
              Lihat Semua Proyek
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* FEATURED PROJECT */}
        <div className="mt-14 grid overflow-hidden bg-white lg:mt-20 lg:grid-cols-12">

          {/* FEATURED IMAGE */}
          <Link
            href={`/projects/${featured.slug}`}
            aria-label={`Lihat detail proyek ${featured.title}`}
            className="group relative block aspect-[16/10] overflow-hidden bg-slate-200 lg:col-span-8 lg:aspect-auto lg:min-h-[480px]"
          >
            {featured.images[0] && (
              <Image
                src={featured.images[0].src}
                alt={featured.images[0].alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

            <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8">
              <span className="inline-flex border border-white/40 bg-slate-950/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                Featured Project
              </span>
            </div>
          </Link>

          {/* FEATURED INFORMATION */}
          <div className="flex flex-col justify-between bg-slate-950 p-7 text-white sm:p-10 lg:col-span-4 lg:p-9 xl:p-11">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
                  {featured.category}
                </span>

                <span className="text-xs tabular-nums text-white/40">
                  01 / 03
                </span>
              </div>

              <h3 className="mt-8 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                {featured.title}
              </h3>

              <p className="mt-5 text-sm leading-7 text-slate-300">
                {featured.desc}
              </p>

              <div className="mt-8 border-t border-white/15 pt-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Project Role
                </span>

                <p className="mt-2 text-sm font-medium text-white">
                  {featured.role}
                </p>
              </div>
            </div>

            <Link
              href={`/projects/${featured.slug}`}
              className="group mt-10 inline-flex items-center gap-3 border-t border-white/15 pt-6 text-sm font-semibold text-white transition-colors hover:text-emerald-400"
            >
              Lihat Detail Proyek
              <span className="text-lg transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* SUPPORTING PROJECTS */}
        {supporting.length > 0 && (
          <div className="mt-14 grid gap-8 md:grid-cols-2 lg:mt-16 lg:gap-10">
            {supporting.map((project, index) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="group block"
                aria-label={`Lihat detail proyek ${project.title}`}
              >
                {/* PROJECT IMAGE */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                  {project.images[0] && (
                    <Image
                      src={project.images[0].src}
                      alt={project.images[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  )}

                  <div className="absolute inset-0 bg-slate-950/0 transition-colors duration-300 group-hover:bg-slate-950/10" />

                  <span className="absolute left-5 top-5 bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-800">
                    0{index + 2} / 03
                  </span>
                </div>

                {/* PROJECT INFORMATION */}
                <div className="mt-6 border-b border-slate-200 pb-7 transition-colors group-hover:border-emerald-600">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
                      {project.category}
                    </span>

                    <span className="text-xs text-slate-500">
                      {project.role}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-4">
                    <h3 className="text-xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-600 sm:text-2xl">
                      {project.title}
                    </h3>

                    <span className="mt-1 shrink-0 text-xl text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-emerald-600">
                      →
                    </span>
                  </div>

                  <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                    {project.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* FOOTNOTE */}
        <div className="mt-14 grid gap-5 border-t border-slate-200 pt-8 sm:grid-cols-[180px_1fr] sm:gap-10 lg:mt-20 lg:pt-10">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Project Delivery
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-500">
            Setiap proyek memiliki kebutuhan teknis dan lingkup
            pekerjaan yang berbeda. Informasi lebih lanjut mengenai
            pengalaman pelaksanaan dan dokumentasi proyek dapat
            disampaikan untuk kebutuhan penawaran, tender, maupun
            pembahasan teknis bersama calon klien.
          </p>
        </div>

      </div>
    </section>
  );
}
