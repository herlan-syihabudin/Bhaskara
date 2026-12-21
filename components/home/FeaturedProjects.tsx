import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/projectsData";

export default function FeaturedProjects() {
  const featured = projects[0];
  const supporting = projects.slice(1, 3);

  if (!featured) return null;

  const featuredMeta = [
    (featured as { location?: string }).location,
    (featured as { year?: string | number }).year,
  ].filter(Boolean);

  return (
    <section
      id="featured-projects"
      aria-labelledby="featured-projects-heading"
      className="relative overflow-hidden bg-slate-50/90"
    >
      {/* SUBTLE ARCHITECTURAL GRID */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a07_1px,transparent_1px),linear-gradient(to_bottom,#0f172a07_1px,transparent_1px)] bg-[size:64px_64px]"
      />

      <div className="container-bbm relative z-10 py-24 sm:py-28 lg:py-32">
        {/* SECTION HEADER */}
        <div className="grid gap-8 border-b border-slate-200/90 pb-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
              <span aria-hidden="true" className="h-[1.5px] w-8 bg-emerald-600" />
              Project Experience
            </span>

            <h2
              id="featured-projects-heading"
              className="mt-5 max-w-3xl text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-5xl"
            >
              Pengalaman Pelaksanaan Proyek
              <span className="mt-1 block text-emerald-700">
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
              className="group inline-flex w-fit items-center gap-3 border-b border-slate-900 pb-2 text-sm font-semibold text-slate-950 transition-colors hover:border-emerald-600 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <span>Lihat Semua Proyek</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>

        {/* FEATURED PROJECT */}
        <article className="mt-12 grid overflow-hidden border border-slate-800/90 bg-[#0B1320] shadow-[0_24px_70px_-28px_rgba(11,19,32,0.55)] lg:mt-16 lg:grid-cols-12">
          {/* FEATURED IMAGE */}
          <Link
            href={`/projects/${featured.slug}`}
            aria-label={`Lihat detail proyek ${featured.title}`}
            className="group relative block aspect-[16/10] overflow-hidden bg-slate-900 lg:col-span-8 lg:aspect-auto lg:min-h-[500px]"
          >
            {featured.images[0] && (
              <Image
                src={featured.images[0].src}
                alt={featured.images[0].alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/70 via-[#0B1320]/15 to-transparent" />

            <div className="absolute bottom-5 left-5 flex flex-wrap items-center gap-2 sm:bottom-8 sm:left-8">
              <span className="inline-flex items-center gap-2 border border-emerald-400/50 bg-[#0B1320]/80 px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 bg-emerald-400" />
                Featured Project
              </span>
              {featuredMeta.length > 0 && (
                <span className="inline-flex border border-white/20 bg-[#0B1320]/70 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm">
                  {featuredMeta.join(" · ")}
                </span>
              )}
            </div>
          </Link>

          {/* FEATURED INFORMATION */}
          <div className="relative flex flex-col justify-between border-t border-white/10 bg-[#0B1320] p-7 text-white sm:p-10 lg:col-span-4 lg:border-l lg:border-t-0 lg:p-9 xl:p-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
            />

            <div>
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  {featured.category}
                </span>

                <span className="font-mono text-xs tracking-[0.18em] tabular-nums text-white/55">
                  01 / 03
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-white sm:text-3xl">
                {featured.title}
              </h3>

              <p className="mt-4 text-sm leading-[1.8] text-slate-300">
                {featured.desc}
              </p>

              <div className="mt-8 border-t border-white/12 pt-5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Project Role
                </span>

                <p className="mt-1.5 text-sm font-medium text-white">
                  {featured.role}
                </p>
              </div>
            </div>

            <Link
              href={`/projects/${featured.slug}`}
              className="group/link mt-10 inline-flex items-center justify-between border-t border-white/12 pt-5 text-sm font-semibold text-white transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Lihat Detail Proyek</span>
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center border border-white/20 text-xs transition-all duration-300 group-hover/link:translate-x-1 group-hover/link:border-emerald-400 group-hover/link:bg-emerald-500 group-hover/link:text-slate-950"
              >
                →
              </span>
            </Link>
          </div>
        </article>

        {/* SUPPORTING PROJECTS */}
        {supporting.length > 0 && (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:mt-12 lg:gap-8">
            {supporting.map((project, index) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                aria-label={`Lihat detail proyek ${project.title}`}
                className="group relative flex flex-col overflow-hidden border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_20px_50px_-28px_rgba(15,23,42,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 z-10 h-[2px] bg-transparent transition-colors duration-300 group-hover:bg-emerald-600"
                />

                {/* PROJECT IMAGE */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  {project.images[0] && (
                    <Image
                      src={project.images[0].src}
                      alt={project.images[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

                  <span className="absolute left-4 top-4 border border-slate-900/15 bg-white/95 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] tabular-nums text-slate-950 backdrop-blur-sm">
                    0{index + 2} / 03
                  </span>
                </div>

                {/* PROJECT INFORMATION */}
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                        {project.category}
                      </span>

                      <span className="font-mono text-[11px] text-slate-500">
                        {project.role}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-4">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-slate-950 transition-colors group-hover:text-emerald-700 sm:text-2xl">
                        {project.title}
                      </h3>

                      <span
                        aria-hidden="true"
                        className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-slate-200 text-xs text-slate-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-emerald-600 group-hover:bg-emerald-600 group-hover:text-white"
                      >
                        ↗
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {project.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* FOOTNOTE */}
        <div className="mt-12 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-[200px_1fr] sm:gap-10">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Project Delivery
          </span>

          <p className="max-w-3xl text-sm leading-7 text-slate-600">
            Lingkup dan dokumentasi teknis disesuaikan dengan kebutuhan
            setiap proyek; rincian referensi serta klarifikasi tender dapat
            disampaikan saat pembahasan bersama klien.
          </p>
        </div>
      </div>
    </section>
  );
}
