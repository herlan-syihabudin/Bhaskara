import type { Metadata } from "next";
import Image from "next/image";
import Script from "next/script";

import WhatWeDo from "@/components/home/WhatWeDo";
import TrustBar from "@/components/home/TrustBar";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import CallToAction from "@/components/home/CallToAction";
import WhyBBM from "@/components/home/WhyBBM";
import Reveal from "@/components/ui/Reveal";
import ClientSummary from "@/components/credentials/ClientSummary";

/* ================= SEO METADATA ================= */

export const metadata: Metadata = {
  title: "PT Bhaskara Buana Mulya | Engineering & Industrial Supply",

  description:
    "Established in 2016, PT Bhaskara Buana Mulya is a Bekasi-based company providing engineering support, industrial supply, and project execution services for industrial and commercial needs.",

  alternates: {
    // Sementara menggunakan URL Vercel.
    // Ganti setelah domain resmi sudah aktif.
    canonical: "https://bhaskara-lqtk.vercel.app/",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://bhaskara-lqtk.vercel.app/",
    siteName: "PT Bhaskara Buana Mulya",
    title:
      "PT Bhaskara Buana Mulya | Engineering & Industrial Supply",
    description:
      "Established in 2016. Engineering support, industrial supply, and project execution services based in Bekasi, Indonesia.",
    images: [
      {
        url: "/hero-project.jpg",
        width: 1200,
        height: 630,
        alt: "PT Bhaskara Buana Mulya - Engineering and Industrial Project",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "PT Bhaskara Buana Mulya",
    description:
      "Engineering support, industrial supply, and project execution services.",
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

  /* ================= LOCAL BUSINESS SCHEMA ================= */
  const localSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "PT Bhaskara Buana Mulya",
    legalName: "PT Bhaskara Buana Mulya",
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    image: `${baseUrl}/hero-project.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Raya Kedaung, Cimuning",
      addressLocality: "Bekasi",
      addressRegion: "Jawa Barat",
      postalCode: "17155",
      addressCountry: "ID",
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Jabodetabek" },
      { "@type": "AdministrativeArea", name: "Pulau Jawa" },
      { "@type": "Country", name: "Indonesia" },
    ],
    description:
      "Engineering-driven general contractor providing industrial construction, civil & steel works, MEP engineering, and interior fit-out services across Indonesia.",
  };

  return (
    <>
      {/* ===== LOCAL SEO SCHEMA ===== */}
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
      alt="Industrial engineering and project execution"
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

      <p className="mb-5 text-xs font-semibold tracking-[0.25em] text-gray-600">
        ENGINEERING • INDUSTRIAL SUPPLY • PROJECT EXECUTION
      </p>

      <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
        Supporting Industrial Projects Through
        <span className="mt-2 block text-[#2F6F55]">
          Engineering and Reliable Solutions.
        </span>
      </h1>

      <p className="mt-7 max-w-2xl text-base leading-8 text-gray-700 sm:text-lg">
        PT Bhaskara Buana Mulya provides engineering support,
        industrial supply, and project execution services
        for industrial and commercial requirements.
      </p>

      <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600">
        Established in 2016 and based in Bekasi, West Java,
        we work to support project requirements through
        practical solutions, technical coordination,
        and responsible execution.
      </p>

      <div className="mt-9 flex flex-wrap gap-4">
        <Link
          href="/contact"
          className="rounded-lg px-7 py-3.5 text-sm font-semibold
                     text-white transition hover:opacity-90"
          style={{ backgroundColor: "#2F6F55" }}
        >
          Discuss Your Project
        </Link>

        <Link
          href="/services"
          className="rounded-lg border border-[#2F6F55] px-7 py-3.5
                     text-sm font-semibold text-[#2F6F55]
                     transition hover:bg-[#2F6F55]/5"
        >
          Explore Our Services
        </Link>
      </div>
    </div>

    {/* RIGHT INFORMATION CARD */}
    <div className="lg:col-span-5">
      <div className="rounded-2xl border border-gray-200
                      bg-white/95 p-7 shadow-lg backdrop-blur sm:p-8">

        <p className="text-xs font-semibold tracking-[0.2em] text-gray-500">
          COMPANY OVERVIEW
        </p>

        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8">

          <div>
            <p className="text-sm text-gray-500">Established</p>
            <p className="mt-2 text-3xl font-semibold text-gray-900">
              2016
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Company foundation
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Head Office</p>
            <p className="mt-2 text-xl font-semibold text-gray-900">
              Bekasi
            </p>
            <p className="mt-1 text-xs text-gray-500">
              West Java, Indonesia
            </p>
          </div>

          <div className="border-t border-gray-200 pt-5">
            <p className="text-sm text-gray-500">Business Focus</p>
            <p className="mt-2 text-base font-semibold text-gray-900">
              Industrial Supply
            </p>
            <p className="text-sm text-gray-600">
              Products and technical requirements
            </p>
          </div>

          <div className="border-t border-gray-200 pt-5">
            <p className="text-sm text-gray-500">Technical Focus</p>
            <p className="mt-2 text-base font-semibold text-gray-900">
              Engineering
            </p>
            <p className="text-sm text-gray-600">
              Project support and execution
            </p>
          </div>

        </div>

        <div className="mt-7 border-t border-gray-200 pt-5">
          <p className="text-sm leading-6 text-gray-600">
            Supporting industrial and commercial project requirements
            through coordinated technical and supply services.
          </p>
        </div>

      </div>
    </div>

  </div>
</section>


      {/* ================= LOCAL SEO CONTEXT (SAFE) ================= */}
      <section className="sr-only">
        <h2>General Contractor & MEP Engineering in Jabodetabek and Indonesia</h2>
        <p>
          PT Bhaskara Buana Mulya is a Bekasi-based general contractor providing
          industrial construction, civil and structural steel works, MEP engineering,
          and interior fit-out services across Jabodetabek, Jawa, and Indonesia.
        </p>
      </section>

      {/* ================= CONTENT ================= */}
      <WhatWeDo />
      <TrustBar />
      <ClientSummary />
      <WhyBBM />
      <FeaturedProjects />
      <CallToAction />
    </>
  );
}
