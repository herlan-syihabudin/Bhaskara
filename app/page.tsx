
import type { Metadata } from "next";
import Image from "next/image";
import Script from "next/script";
import Link from "next/link";

import WhatWeDo from "@/components/home/WhatWeDo";
import TrustBar from "@/components/home/TrustBar";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import CallToAction from "@/components/home/CallToAction";
import WhyBBM from "@/components/home/WhyBBM";
import ClientSummary from "@/components/credentials/ClientSummary";

/* ================= SEO METADATA ================= */

export const metadata: Metadata = {
  title:
    "General Contractor & Engineering | PT Bhaskara Buana Mulya",

  description:
    "PT Bhaskara Buana Mulya adalah general contractor di Bekasi sejak 2016, melayani pekerjaan sipil, mekanikal, elektrikal, plumbing, engineering, dan industrial supply.",

  keywords: [
    "general contractor Indonesia",
    "general contractor Bekasi",
    "kontraktor sipil",
    "kontraktor mekanikal",
    "kontraktor elektrikal",
    "kontraktor plumbing",
    "kontraktor MEP",
    "engineering contractor",
    "industrial construction",
    "industrial supply Indonesia",
    "jasa konstruksi industri",
    "kontraktor proyek industri",
    "PT Bhaskara Buana Mulya",
  ],

  alternates: {
    canonical: "https://bhaskara-lqtk.vercel.app/",
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://bhaskara-lqtk.vercel.app/",
    siteName: "PT Bhaskara Buana Mulya",
    title:
      "General Contractor & Engineering | PT Bhaskara Buana Mulya",
    description:
      "Layanan konstruksi, engineering, dan industrial supply untuk kebutuhan proyek industri dan komersial. Berbasis di Bekasi sejak 2016.",
    images: [
      {
        url: "/hero-project.jpg",
        width: 1200,
        height: 630,
        alt: "PT Bhaskara Buana Mulya - General Contractor and Engineering",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "PT Bhaskara Buana Mulya",
    description:
      "General Contractor, Engineering & Industrial Supply untuk proyek industri dan komersial.",
    images: ["/hero-project.jpg"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

/* ================= PAGE ================= */

export default function HomePage() {
  const baseUrl = "https://bhaskara-lqtk.vercel.app";

  /* ================= BUSINESS SCHEMA ================= */

  const localSchema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: "PT Bhaskara Buana Mulya",
    legalName: "PT Bhaskara Buana Mulya",
    url: baseUrl,
    logo: `${baseUrl}/logo-bbm.png`,
    image: `${baseUrl}/hero-project.jpg`,

    foundingDate: "2016",

    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Raya Kedaung, Cimuning",
      addressLocality: "Bekasi",
      addressRegion: "Jawa Barat",
      postalCode: "17155",
      addressCountry: "ID",
    },

    areaServed: [
      {
        "@type": "AdministrativeArea",
        name: "Jabodetabek",
      },
      {
        "@type": "AdministrativeArea",
        name: "Pulau Jawa",
      },
      {
        "@type": "Country",
        name: "Indonesia",
      },
    ],

    description:
      "PT Bhaskara Buana Mulya adalah perusahaan general contractor dan engineering yang berbasis di Bekasi sejak 2016. Melayani pekerjaan konstruksi sipil, mekanikal, elektrikal, plumbing, engineering, serta pengadaan material dan peralatan industri.",

    knowsAbout: [
      "General Contracting",
      "Civil Construction",
      "Mechanical Works",
      "Electrical Works",
      "Plumbing",
      "Engineering Services",
      "Industrial Supply",
      "Project Execution",
    ],
  };

  return (
    <>
      {/* ===== BUSINESS SCHEMA ===== */}

      <Script
        id="local-business-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localSchema),
        }}
      />

      {/* ================= HERO SECTION ================= */}

      <section className="relative isolate overflow-hidden border-b border-gray-200">

        {/* BACKGROUND */}

        <div className="absolute inset-0 -z-10">
          <Image
            src="/hero-project.jpg"
            alt="General contracting and engineering project"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-white/75" />

          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/55" />
        </div>

        <div className="container-bbm grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:py-28">

          {/* LEFT CONTENT */}

          <div className="lg:col-span-7">

            <p className="mb-5 text-xs font-semibold tracking-[0.2em] text-gray-600">
              GENERAL CONTRACTOR • ENGINEERING • INDUSTRIAL SUPPLY
            </p>

            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
              General Contractor
              <span className="mt-2 block text-[#2F6F55]">
                & Engineering Solutions
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-gray-700 sm:text-lg">
              PT Bhaskara Buana Mulya menyediakan layanan konstruksi
              dan engineering untuk kebutuhan proyek industri dan
              komersial, mencakup pekerjaan sipil, mekanikal,
              elektrikal, serta plumbing.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600">
              Sebagai mitra pelaksanaan proyek, kami mendukung
              koordinasi teknis, pengadaan material dan peralatan,
              serta pengelolaan pekerjaan di lapangan hingga
              penyelesaian proyek.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                href="/contact"
                className="rounded-lg px-7 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: "#2F6F55" }}
              >
                Konsultasikan Proyek
              </Link>

              <Link
                href="/services"
                className="rounded-lg border border-[#2F6F55] px-7 py-3.5 text-sm font-semibold text-[#2F6F55] transition hover:bg-[#2F6F55]/5"
              >
                Lihat Layanan Kami
              </Link>

            </div>
          </div>

          {/* RIGHT INFORMATION CARD */}

          <div className="lg:col-span-5">

            <div className="rounded-2xl border border-gray-200 bg-white/95 p-7 shadow-lg backdrop-blur sm:p-8">

              <p className="text-xs font-semibold tracking-[0.2em] text-gray-500">
                PROFIL PERUSAHAAN
              </p>

              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8">

                <div>
                  <p className="text-sm text-gray-500">
                    Berdiri Sejak
                  </p>

                  <p className="mt-2 text-3xl font-semibold text-gray-900">
                    2016
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Established
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Kantor Pusat
                  </p>

                  <p className="mt-2 text-xl font-semibold text-gray-900">
                    Bekasi
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Jawa Barat, Indonesia
                  </p>
                </div>

                <div className="border-t border-gray-200 pt-5">
                  <p className="text-sm text-gray-500">
                    Bidang Utama
                  </p>

                  <p className="mt-2 text-base font-semibold text-gray-900">
                    Construction
                  </p>

                  <p className="text-sm text-gray-600">
                    Civil, Mechanical, Electrical & Plumbing
                  </p>
                </div>

                <div className="border-t border-gray-200 pt-5">
                  <p className="text-sm text-gray-500">
                    Layanan Pendukung
                  </p>

                  <p className="mt-2 text-base font-semibold text-gray-900">
                    Engineering & Supply
                  </p>

                  <p className="text-sm text-gray-600">
                    Technical coordination and material procurement
                  </p>
                </div>

              </div>

              <div className="mt-7 border-t border-gray-200 pt-5">

                <p className="text-sm leading-6 text-gray-600">
                  Mendukung kebutuhan proyek melalui koordinasi
                  pekerjaan konstruksi, engineering, dan pengadaan
                  material dalam satu koordinasi pelaksanaan.
                </p>

              </div>

            </div>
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
