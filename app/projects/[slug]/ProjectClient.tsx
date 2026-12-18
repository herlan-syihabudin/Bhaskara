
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
  const activeImage =
    activeIndex !== null ? images[activeIndex] : null;

  /* ===============================
     LIGHTBOX KEYBOARD & SCROLL
  ================================ */
  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveIndex(null);
      }

      if (e.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null
            ? null
            : (current + 1) % images.length
        );
      }

      if (e.key === "ArrowLeft") {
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

  function showPrevious() {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current - 1 + images.length) % images.length
    );
  }

  function showNext() {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current + 1) % images.length
    );
  }

  return (
    <section className="bg-white">
      <div className="container-bbm py-20 lg:py-28">

        {/* ===============================
            BREADCRUMB
        =============================== */}
        <nav
          aria-label="Breadcrumb"
          className="text-sm text-gray-500"
        >
          <Link
            href="/"
            className="hover:underline"
          >
            Home
          </Link>

          <span className="mx-2">/</span>

          <Link
            href="/projects"
            className="hover:underline"
          >
            Projects
          </Link>

          <span className="mx-2">/</span>

          <span className="text-gray-700">
            {project.title}
          </span>
        </nav>

        {/* ===============================
            PROJECT HEADER
        =============================== */}
        <div className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge">
              {project.category}
            </span>

            {project.role && (
              <span className="text-xs font-semibold uppercase
                               tracking-wider text-gray-500">
                {project.role}
              </span>
            )}

            {project.year && (
              <span className="text-xs text-gray-500">
                {project.year}
              </span>
            )}
          </div>

          <h1 className="mt-5">
            {project.title}
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-gray-800">
            {project.overview}
          </p>

          {project.desc && (
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              {project.desc}
            </p>
          )}
        </div>

        {/* ===============================
            PROJECT IMAGE GALLERY
        =============================== */}
        {images.length > 0 && (
          <div className="mt-14">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase
                             tracking-widest text-gray-700">
                Project Gallery
              </h2>

              <span className="text-xs text-gray-500">
                {images.length} Project Photos
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img, idx) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Lihat foto proyek ${idx + 1}`}
                  className="group relative overflow-hidden rounded-xl
                             border border-gray-200 bg-gray-100
                             text-left focus:outline-none
                             focus:ring-2 focus:ring-gray-500"
                >
                  <div className="relative h-56 w-full">
                    <Image
                      src={img.src}
                      alt={img.alt || project.title}
                      fill
                      sizes="(max-width: 640px) 100vw,
                             (max-width: 1024px) 50vw,
                             33vw"
                      priority={idx === 0}
                      className="object-cover transition-transform
                                 duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center
                                    justify-center bg-black/0
                                    transition group-hover:bg-black/20">
                      <span className="rounded-full bg-white/90 px-4
                                       py-2 text-xs font-medium
                                       text-gray-900 opacity-0
                                       transition group-hover:opacity-100">
                        View Image
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===============================
            PROJECT SCOPE & EXECUTION
        =============================== */}
        <div className="mt-20 grid max-w-5xl gap-8 md:grid-cols-2">

          {/* PROJECT SCOPE */}
          <div className="card p-7 sm:p-8">
            <span className="text-xs font-semibold uppercase
                             tracking-widest text-gray-500">
              SCOPE OF WORK
            </span>

            <h2 className="mt-3 text-xl font-semibold text-gray-900">
              Lingkup Pekerjaan
            </h2>

            <ul className="mt-6 space-y-3 text-sm leading-relaxed
                           text-gray-700">
              {project.scope.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0
                                   rounded-full bg-gray-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* EXECUTION */}
          <div className="card p-7 sm:p-8">
            <span className="text-xs font-semibold uppercase
                             tracking-widest text-gray-500">
              PROJECT EXECUTION
            </span>

            <h2 className="mt-3 text-xl font-semibold text-gray-900">
              Pelaksanaan dan Koordinasi
            </h2>

            <ul className="mt-6 space-y-3 text-sm leading-relaxed
                           text-gray-700">
              {project.execution.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0
                                   rounded-full bg-gray-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* ===============================
            PROJECT APPROACH
        =============================== */}
        <div className="mt-20 max-w-4xl border-t border-gray-200 pt-10">
          <span className="text-xs font-semibold uppercase
                           tracking-widest text-gray-500">
            PROJECT DELIVERY
          </span>

          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            Pendekatan Pelaksanaan Proyek
          </h2>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">
            Proyek ini merupakan bagian dari pengalaman
            pelaksanaan PT Bhaskara Buana Mulya sebagai
            Main Contractor. Pelaksanaan pekerjaan mencakup
            koordinasi teknis, pengelolaan lingkup pekerjaan,
            serta pengawasan sesuai kebutuhan dan ketentuan
            proyek.
          </p>
        </div>

        {/* ===============================
            CTA
        =============================== */}
        <div className="mt-16 max-w-4xl rounded-2xl bg-gray-50 p-8 sm:p-10">
          <h2 className="text-xl font-semibold text-gray-900">
            Punya Kebutuhan Proyek Serupa?
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600">
            Diskusikan kebutuhan konstruksi dan engineering
            Anda bersama PT Bhaskara Buana Mulya.
            Kami terbuka untuk pembahasan lingkup pekerjaan,
            kebutuhan teknis, dan rencana pelaksanaan proyek.
          </p>

          <Link
            href="/contact"
            className="btn-primary mt-7 inline-flex px-8 py-4"
          >
            Konsultasikan Proyek Anda
          </Link>
        </div>

        {/* ===============================
            CONFIDENTIALITY
        =============================== */}
        <div className="mt-10 max-w-3xl">
          <p className="text-xs leading-relaxed text-gray-500">
            Informasi dan dokumentasi proyek ditampilkan
            dengan memperhatikan kerahasiaan data serta
            ketentuan Non-Disclosure Agreement (NDA),
            apabila berlaku.
          </p>
        </div>

      </div>

      {/* ===============================
          LIGHTBOX
      =============================== */}
      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center
                     justify-center bg-black/90 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeri foto ${project.title}`}
          onClick={() => setActiveIndex(null)}
        >
          {/* CLOSE */}
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Tutup galeri"
            className="absolute right-5 top-5 z-20 rounded-xl
                       bg-white/10 px-4 py-3 text-white
                       transition hover:bg-white/20"
          >
            Close ✕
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
              className="absolute left-3 z-20 rounded-full
                         bg-white/10 px-4 py-3 text-2xl
                         text-white transition hover:bg-white/20
                         sm:left-8"
            >
              ‹
            </button>
          )}

          {/* IMAGE */}
          <div
            className="relative h-[70vh] w-[88vw] max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.src}
              alt={activeImage.alt || project.title}
              fill
              sizes="90vw"
              className="rounded-lg bg-black object-contain"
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
              className="absolute right-3 z-20 rounded-full
                         bg-white/10 px-4 py-3 text-2xl
                         text-white transition hover:bg-white/20
                         sm:right-8"
            >
              ›
            </button>
          )}

          {/* COUNTER */}
          <div className="absolute bottom-5 left-0 right-0
                          text-center text-sm text-white/80">
            {activeIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </section>
  );
}
