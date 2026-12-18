
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import WhatWeDo from "@/components/home/WhatWeDo";
import TrustBar from "@/components/home/TrustBar";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import CallToAction from "@/components/home/CallToAction";
import WhyBBM from "@/components/home/WhyBBM";
import ClientSummary from "@/components/credentials/ClientSummary";

/* ================= SEO METADATA ================= */

const baseUrl = "https://bhaskara-lqtk.vercel.app";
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
      {/* ================= HERO SECTION ================= */}

      <section className="relative flex min-h-[85vh] w-full items-end overflow-hidden bg-slate-950 pb-16 pt-32 sm:pb-24">

        {/* BACKGROUND IMAGE */}

        <div className="absolute inset-0 z-0">
          <Image
            src="/hero-project.jpg"
            alt="Industrial construction project by PT Bhaskara Buana Mulya"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-70"
          />

          {/* DARK OVERLAY */}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/20" />

          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/50 via-transparent to-transparent" />
        </div>

        {/* HERO CONTENT */}

        <div className="container-bbm relative z-10 grid w-full items-end gap-10 lg:grid-cols-12">

          {/* MAIN HEADLINE */}

          <div className="lg:col-span-8">

            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400 sm:text-sm">
              General Contractor & Engineering
              <span className="mx-2 text-white/50">•</span>
              Established 2016
            </p>

            <h1 className="max-w-5xl text-4xl font-medium leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-7xl">
              Building Industrial
              <br />
              <span className="text-white">
                & Commercial Facilities
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              PT Bhaskara Buana Mulya menangani pelaksanaan proyek
              konstruksi industri dan komersial sebagai Main Contractor,
              mencakup pekerjaan Civil & Structural, Mechanical,
              Electrical & Plumbing (MEP), serta Interior Works.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
              Didukung koordinasi engineering, pengadaan material dan
              peralatan, serta pengelolaan pekerjaan di lapangan sesuai
              lingkup dan kebutuhan setiap proyek.
            </p>

          </div>

          {/* CTA */}

          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">

            <div className="flex flex-wrap gap-3">

              <Link
                href="/contact"
                className="rounded-none bg-emerald-600 px-7 py-4 text-sm font-semibold tracking-wide text-white transition duration-300 hover:bg-emerald-500"
              >
                Konsultasikan Proyek
                <span className="ml-2">→</span>
              </Link>

              <Link
                href="/services"
                className="rounded-none border border-white/40 px-7 py-4 text-sm font-semibold tracking-wide text-white backdrop-blur-sm transition duration-300 hover:border-white hover:bg-white/10"
              >
                Lihat Layanan
              </Link>

            </div>

            <p className="text-xs tracking-wide text-slate-400">
              Bekasi, West Java · Indonesia
            </p>

          </div>
        </div>
      </section>

      {/* ================= MAIN CONTENT ================= */}

      <WhatWeDo />

      <TrustBar />

      <ClientSummary />

      <WhyBBM />

      <FeaturedProjects />

      <CallToAction />
    </>
  );
}
