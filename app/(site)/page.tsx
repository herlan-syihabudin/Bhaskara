import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import WhatWeDo from "@/components/home/WhatWeDo";
import WhyBBM from "@/components/home/WhyBBM";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import CallToAction from "@/components/home/CallToAction";
import ClientSummary from "@/components/credentials/ClientSummary";

/* ================= SEO METADATA ================= */

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

const heroImage = `${baseUrl}/hero-project.jpg`;

export const metadata: Metadata = {
  title:
    "General Contractor & Engineering | PT Bhaskara Buana Mulya",

  description:
    "PT Bhaskara Buana Mulya adalah General Contractor berbasis di Bekasi yang menangani proyek konstruksi industri dan komersial sebagai Main Contractor, mencakup Civil & Structural, MEP, dan Interior Works.",

  keywords: [
    "general contractor Indonesia",
    "general contractor Bekasi",
    "main contractor Indonesia",
    "kontraktor industri",
    "kontraktor sipil",
    "kontraktor struktur baja",
    "kontraktor mekanikal",
    "kontraktor elektrikal",
    "kontraktor plumbing",
    "kontraktor MEP",
    "engineering contractor",
    "industrial construction",
    "jasa konstruksi industri",
    "kontraktor proyek industri",
    "PT Bhaskara Buana Mulya",
  ],

  alternates: {
    canonical: `${baseUrl}/`,
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: `${baseUrl}/`,
    siteName: "PT Bhaskara Buana Mulya",
    title:
      "General Contractor & Engineering | PT Bhaskara Buana Mulya",
    description:
      "Pelaksanaan proyek konstruksi industri dan komersial sebagai Main Contractor, didukung Civil & Structural, Mechanical, Electrical & Plumbing, serta engineering coordination.",
    images: [
      {
        url: heroImage,
        width: 1200,
        height: 630,
        alt: "PT Bhaskara Buana Mulya - Industrial Construction & Engineering",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title:
      "PT Bhaskara Buana Mulya | General Contractor & Engineering",
    description:
      "General Contractor untuk proyek industri dan komersial di Indonesia.",
    images: [heroImage],
  },

  robots: {
    index: true,
    follow: true,
  },
};

/* ================= HOMEPAGE ================= */

export default function HomePage() {
  return (
    <>
      {/* ================= GLOBAL CORPORATE HERO ================= */}

      <section
        id="hero"
        data-hero-theme="dark"
        aria-labelledby="hero-heading"
        className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#101C2B]"
      >
        {/* BACKGROUND IMAGE */}

        <div className="absolute inset-0 -z-10">
          <Image
            src="/hero-project.jpg"
            alt="Industrial construction and engineering by PT Bhaskara Buana Mulya"
            fill
            priority
            sizes="100vw"
            quality={90}
            className="object-cover object-center"
          />

          {/* CINEMATIC OVERLAY */}

          <div className="absolute inset-0 bg-[#101C2B]/20" />

          <div className="absolute inset-0 bg-gradient-to-r from-[#101C2B]/90 via-[#101C2B]/55 to-[#101C2B]/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/95 via-[#101C2B]/15 to-[#101C2B]/40" />
        </div>

        {/* HERO CONTENT */}

        <div className="container-bbm relative z-10 w-full pb-12 pt-36 sm:pb-16 sm:pt-40 lg:pb-20">

          <div className="grid items-end gap-12 lg:grid-cols-12">

            {/* MAIN CONTENT */}

            <div className="lg:col-span-9">

              {/* HEADLINE */}

              <h1
                id="hero-heading"
                className="max-w-5xl text-[2.7rem] font-medium leading-[1.04] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl xl:text-8xl"
              >
                Building Industrial

                <span className="mt-2 block text-white/75">
                  & Commercial Facilities.
                </span>
              </h1>

              {/* DESCRIPTION */}

              <p className="mt-7 max-w-2xl text-sm leading-7 text-white/80 sm:mt-8 sm:text-lg sm:leading-8">
                PT Bhaskara Buana Mulya adalah perusahaan General Contractor
                dan Engineering untuk fasilitas industri dan komersial,
                mencakup Civil & Structural, Mechanical, Electrical & Plumbing,
                serta Interior Works.
              </p>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">
                Setiap pekerjaan didukung koordinasi engineering, pengadaan material dan
                peralatan yang tepat, serta management pengelolaan pekerjaan lapangan disesuaikan dengan
                spesifikasi dan kebutuhan masing-masing proyek.
              </p>

              {/* SERVICE TAGS */}

              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  {
                    label: "Industrial",
                    href: "/industries#industry-portfolio",
                  },
                  {
                    label: "Commercial",
                    href: "/industries#commercial-facilities",
                  },
                  {
                    label: "Civil & Structural",
                    href: "/capabilities/civil-structural-works",
                  },
                  {
                    label: "MEP",
                    href: "/capabilities/mep-engineering",
                  },
                  {
                    label: "Interior Works",
                    href: "/capabilities/interior-fit-out",
                  },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group inline-flex min-h-10 items-center gap-2
                      border border-white/25 bg-white/[0.05]
                      px-4 py-2 text-[10px] font-semibold uppercase
                      tracking-[0.13em] text-white/85 backdrop-blur-md
                      transition-all duration-300
                      hover:border-emerald-400
                      hover:bg-emerald-600 hover:text-white
                      focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-emerald-400
                      sm:text-xs"
                  >
                    {item.label}

                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300
                        group-hover:translate-x-1"
                    >
                      ↗
                    </span>
                  </Link>
                ))}
              </div>

              {/* EXECUTION POSITIONING */}

              <p className="mt-6 max-w-2xl text-[10px] font-medium uppercase leading-6 tracking-[0.14em] text-white/60 sm:text-xs">
                Safety & Quality-Focused Execution
                <span className="mx-2 text-emerald-400">·</span>
                Engineering Coordination
                <span className="mx-2 text-emerald-400">·</span>
                Project Management
              </p>

              {/* CTA */}

              <div className="mt-9 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">

                <Link
                  href="/contact"
                  className="group inline-flex min-h-14 items-center justify-center gap-4 bg-emerald-600 px-6 py-4 text-xs font-semibold tracking-wide text-white transition duration-300 hover:bg-emerald-500 sm:px-7 sm:text-sm"
                >
                  Konsultasikan Proyek

                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>

                <Link
                  href="/projects"
                  className="group inline-flex min-h-14 items-center justify-center gap-3 border border-white/45 bg-white/[0.03] px-6 py-4 text-xs font-semibold tracking-wide text-white backdrop-blur-sm transition duration-300 hover:border-white hover:bg-white/10 sm:px-7 sm:text-sm"
                >
                  Pengalaman Proyek

                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>

              </div>

            </div>

          </div>

        </div>

        {/* SCROLL INDICATOR - DESKTOP */}

        <Link
          href="#what-we-do"
          aria-label="Explore what we do"
          className="absolute bottom-8 right-8 z-20 hidden flex-col items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-white/55 transition hover:text-white lg:flex"
        >
          <span>Scroll to Explore</span>
          <span aria-hidden="true" className="text-lg">↓</span>
        </Link>

      </section>


      {/* ================= MAIN CONTENT ================= */}

      <WhatWeDo />

      <WhyBBM />

      <FeaturedProjects />

      <ClientSummary />

      <CallToAction />
    </>
  );
}
