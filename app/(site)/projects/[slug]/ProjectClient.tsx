
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/projectsData";

export default function ProjectClient({
  project,
}: {
  project: Project;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const images = project.images || [];
  const scope = project.scope || [];
  const execution = project.execution || [];

  const activeImage =
    activeIndex !== null ? images[activeIndex] : null;

  const additionalImages = images.slice(1);

  /* =================================
     LIGHTBOX KEYBOARD & SCROLL CONTROL
  ================================= */

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveIndex(null);
      }

      if (e.key === "ArrowRight" && images.length > 1) {
        setActiveIndex((current) =>
          current === null
            ? null
            : (current + 1) % images.length
        );
      }

      if (e.key === "ArrowLeft" && images.length > 1) {
        setActiveIndex((current) =>
          current === null
            ? null
            : (current - 1 + images.length) % images.length
        );
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, images.length]);

  function closeLightbox() {
    setActiveIndex(null);
  }

  function showPrevious() {
    setActiveIndex((current) =>
      current === null || images.length < 2
        ? current
        : (current - 1 + images.length) % images.length
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === null || images.length < 2
        ? current
        : (current + 1) % images.length
    );
  }

  return (
    <main className="overflow-hidden bg-white">

      {/* =================================
          BREADCRUMB
      ================================= */}

      <div className="border-b border-gray-100 bg-white">
        <div className="container-bbm py-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
          >
            <Link
              href="/"
              className="transition hover:text-emerald-700"
            >
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <Link
              href="/projects"
              className="transition hover:text-emerald-700"
            >
              Projects
            </Link>

            <span aria-hidden="true">/</span>

            <span
              className="max-w-[220px] truncate font-medium text-gray-900"
              aria-current="page"
            >
              {project.title}
            </span>
          </nav>
        </div>
      </div>

      {/* =================================
          PROJECT INTRODUCTION
      ================================= */}

      <section className="relative bg-[#101c2b] text-white">
        <div className="container-bbm relative z-10 py-16 sm:py-20 lg:py-24">

          <div className="max-w-4xl">

            <div className="mb-7 flex flex-wrap items-center gap-3">

              <span className="inline-flex items-center border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                Project Experience
              </span>

              {project.category && (
                <span className="text-xs font-medium uppercase tracking-wider text-white/65">
                  {project.category}
                </span>
              )}

            </div>

            <h1 className="max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>

            {project.overview && (
              <p className="mt-7 max-w-3xl text-base leading-8 text-white/75 sm:text-lg">
                {project.overview}
              </p>
            )}

            {project.desc && (
              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55">
                {project.desc}
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-7">

              {project.role && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Project Role
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {project.role}
                  </p>
                </div>
              )}

              {project.year && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Project Year
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {project.year}
                  </p>
                </div>
              )}

              {project.category && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Sector
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {project.category}
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 w-24 bg-emerald-500"
        />
      </section>

      {/* =================================
          FEATURED PROJECT IMAGE
      ================================= */}

      {images.length > 0 && (
        <section className="bg-[#f5f6f7] py-8 sm:py-12">
          <div className="container-bbm">

            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              aria-label="Lihat foto utama proyek"
              className="group relative block w-full overflow-hidden bg-gray-200 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-4"
            >
              <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">

                <Image
                  src={images[0].src}
                  alt={images[0].alt || project.title}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-5 sm:p-8">

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                      Featured Project
                    </span>

                    <p className="mt-2 text-sm font-medium text-white sm:text-base">
                      {images[0].alt || project.title}
                    </p>
                  </div>

                  <span className="hidden shrink-0 border border-white/50 bg-black/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm transition group-hover:bg-white group-hover:text-gray-900 sm:inline-flex">
                    View Gallery ↗
                  </span>

                </div>
              </div>
            </button>

          </div>
        </section>
      )}

      {/* =================================
          PROJECT GALLERY
      ================================= */}

      {additionalImages.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="container-bbm">

            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Project Documentation
                </span>

                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                  Project Gallery
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
                  Dokumentasi visual pekerjaan dan aktivitas proyek.
                </p>
              </div>

              <span className="text-xs font-medium text-gray-500">
                {images.length} Photographs
              </span>

            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {additionalImages.map((img, idx) => {
                const imageIndex = idx + 1;

                return (
                  <button
                    key={`${img.src}-${imageIndex}`}
                    type="button"
                    onClick={() => setActiveIndex(imageIndex)}
                    aria-label={`Lihat foto proyek ${imageIndex + 1}`}
                    className="group relative overflow-hidden bg-gray-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <div className="relative aspect-[4/3] w-full">

                      <Image
                        src={img.src}
                        alt={img.alt || `${project.title} - Photo ${imageIndex + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/20" />

                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between opacity-0 transition duration-300 group-hover:opacity-100">

                        <span className="text-xs font-medium text-white drop-shadow">
                          View Image
                        </span>

                        <span className="text-sm text-white">
                          ↗
                        </span>

                      </div>

                    </div>
                  </button>
                );
              })}

            </div>
          </div>
        </section>
      )}

      {/* =================================
          PROJECT SCOPE & EXECUTION
      ================================= */}

      {(scope.length > 0 || execution.length > 0) && (
        <section className="border-t border-gray-100 bg-[#f7f8f8] py-16 sm:py-20">
          <div className="container-bbm">

            <div className="mb-10 max-w-2xl">

              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Technical Overview
              </span>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                Project Scope & Execution
              </h2>

              <p className="mt-4 text-sm leading-7 text-gray-600">
                Ringkasan lingkup pekerjaan dan aspek pelaksanaan
                berdasarkan dokumentasi proyek.
              </p>

            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              {/* SCOPE */}

              {scope.length > 0 && (
                <div className="border border-gray-200 bg-white p-7 sm:p-9">

                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center bg-emerald-50 text-emerald-700">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M4 5h16M4 12h16M4 19h16" />
                        <path d="M7 3v4M7 10v4M7 17v4" />
                      </svg>
                    </span>

                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                        Work Package
                      </span>

                      <h3 className="mt-1 text-lg font-semibold text-gray-900">
                        Lingkup Pekerjaan
                      </h3>
                    </div>
                  </div>

                  <ul className="mt-8 space-y-4">

                    {scope.map((item, index) => (
                      <li
                        key={`${item}-${index}`}
                        className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                      >
                        <span className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-700">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="text-sm leading-7 text-gray-700">
                          {item}
                        </span>
                      </li>
                    ))}

                  </ul>
                </div>
              )}

              {/* EXECUTION */}

              {execution.length > 0 && (
                <div className="border border-gray-200 bg-white p-7 sm:p-9">

                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center bg-emerald-50 text-emerald-700">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M12 3v18M3 12h18" />
                        <circle cx="12" cy="12" r="8.5" />
                      </svg>
                    </span>

                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                        Delivery & Coordination
                      </span>

                      <h3 className="mt-1 text-lg font-semibold text-gray-900">
                        Pelaksanaan Proyek
                      </h3>
                    </div>
                  </div>

                  <ul className="mt-8 space-y-4">

                    {execution.map((item, index) => (
                      <li
                        key={`${item}-${index}`}
                        className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                      >
                        <span className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-700">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="text-sm leading-7 text-gray-700">
                          {item}
                        </span>
                      </li>
                    ))}

                  </ul>
                </div>
              )}

            </div>
          </div>
        </section>
      )}

      {/* =================================
          PROJECT DELIVERY APPROACH
      ================================= */}

      <section className="bg-white py-16 sm:py-20">
        <div className="container-bbm">

          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Our Approach
              </span>

              <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-3xl">
                Project Delivery & Coordination
              </h2>
            </div>

            <div className="max-w-3xl">

              <p className="text-base leading-8 text-gray-700">
                Setiap proyek memiliki karakteristik teknis,
                kebutuhan sumber daya, serta kondisi pelaksanaan
                yang berbeda. Pendekatan pekerjaan disesuaikan
                dengan lingkup dan persyaratan proyek yang
                disepakati.
              </p>

              <p className="mt-5 text-sm leading-7 text-gray-500">
                Dokumentasi ini memberikan gambaran mengenai
                lingkup pekerjaan, peran perusahaan, serta
                aspek pelaksanaan yang relevan dengan proyek
                yang ditampilkan.
              </p>

              {project.role && (
                <div className="mt-8 border-l-2 border-emerald-500 pl-5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400">
                    Project Involvement
                  </span>

                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {project.role}
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      </section>

      {/* =================================
          CTA
      ================================= */}

      <section className="bg-[#101c2b] py-16 text-white sm:py-20">
        <div className="container-bbm">

          <div className="flex flex-col items-start justify-between gap-9 lg:flex-row lg:items-center">

            <div className="max-w-2xl">

              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Start a Conversation
              </span>

              <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                Punya Kebutuhan Proyek Serupa?
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-white/65">
                Diskusikan kebutuhan konstruksi dan engineering
                Anda bersama PT Bhaskara Buana Mulya. Kami terbuka
                untuk pembahasan lingkup pekerjaan, kebutuhan
                teknis, dan rencana pelaksanaan proyek.
              </p>

            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">

              <Link
                href="/contact"
                className="inline-flex min-h-[52px] items-center justify-center bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Konsultasikan Proyek Anda
                <span className="ml-3" aria-hidden="true">
                  →
                </span>
              </Link>

              <Link
                href="/projects"
                className="inline-flex min-h-[52px] items-center justify-center border border-white/25 px-7 py-4 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                Lihat Proyek Lainnya
              </Link>

            </div>
          </div>
        </div>
      </section>

      {/* =================================
          CONFIDENTIALITY
      ================================= */}

      <section className="border-t border-gray-100 bg-white py-7">
        <div className="container-bbm">

          <p className="max-w-4xl text-xs leading-6 text-gray-500">
            Informasi dan dokumentasi proyek ditampilkan dengan
            memperhatikan kerahasiaan data serta ketentuan
            Non-Disclosure Agreement (NDA), apabila berlaku.
          </p>

        </div>
      </section>

      {/* =================================
          LIGHTBOX
      ================================= */}

      {activeImage && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 px-3 py-16 backdrop-blur-sm sm:px-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeri foto ${project.title}`}
          onClick={closeLightbox}
        >

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Tutup galeri"
            className="absolute right-4 top-4 z-30 inline-flex h-11 items-center justify-center border border-white/20 bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/20 sm:right-8 sm:top-8"
          >
            Close <span className="ml-2">✕</span>
          </button>

          {/* PREVIOUS */}

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrevious();
              }}
              aria-label="Foto sebelumnya"
              className="absolute left-2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:bg-white/25 sm:left-8 sm:h-14 sm:w-14"
            >
              ‹
            </button>
          )}

          {/* IMAGE */}

          <div
            className="relative h-[65vh] w-full max-w-6xl sm:h-[75vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.src}
              alt={activeImage.alt || project.title}
              fill
              sizes="100vw"
              priority
              className="select-none object-contain"
            />
          </div>

          {/* NEXT */}

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Foto berikutnya"
              className="absolute right-2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:bg-white/25 sm:right-8 sm:h-14 sm:w-14"
            >
              ›
            </button>
          )}

          {/* COUNTER */}

          <div className="absolute bottom-5 left-0 right-0 text-center">

            <p className="text-xs font-medium tracking-widest text-white/70">
              {String(activeIndex + 1).padStart(2, "0")}
              {" / "}
              {String(images.length).padStart(2, "0")}
            </p>

            {activeImage.alt && (
              <p className="mt-2 text-xs text-white/50">
                {activeImage.alt}
              </p>
            )}

          </div>
        </div>
      )}

    </main>
  );
}
