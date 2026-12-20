import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";

/* =================================
   SITE CONFIGURATION
================================= */

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

/* =================================
   CAPABILITY DATA
================================= */

const capabilities = {
  "general-contracting": {
    number: "01",
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    category: "Main Contractor",
    headline: "Integrated Construction. Coordinated Execution.",
    seoTitle:
      "General Contractor Indonesia | Industrial & Commercial Projects",
    seoDesc:
      "General contracting services for industrial and commercial projects in Indonesia, supported by project planning, engineering coordination, procurement, and site execution.",
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    imageAlt: "Industrial construction project by Bhaskara Buana Mulya",
    intro:
      "BBM menangani pelaksanaan proyek konstruksi industri dan komersial sebagai Main Contractor, dengan mengintegrasikan perencanaan, koordinasi teknis, pengadaan, dan pengendalian pekerjaan di lapangan.",
    summary:
      "Pendekatan ini membantu mengoordinasikan berbagai disiplin pekerjaan, tenaga kerja, subcontractor, material, serta aktivitas proyek berdasarkan lingkup dan kebutuhan klien.",
    scope: [
      "Project planning, scheduling, dan pelaksanaan pekerjaan",
      "Koordinasi Civil, Structural, MEP, dan Interior Works",
      "Procurement material dan peralatan proyek",
      "Koordinasi tenaga kerja dan subcontractor",
      "Site supervision, progress monitoring, dan koordinasi klien",
    ],
    controls: [
      "Scope clarification dan technical review",
      "Project scheduling dan work sequencing",
      "Koordinasi biaya dan kebutuhan sumber daya",
      "Pengawasan progres dan kualitas pekerjaan",
      "Dokumentasi dan project handover sesuai lingkup",
    ],
  },

  "civil-structural-works": {
    number: "02",
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    category: "Civil Engineering",
    headline: "Building the Foundation for Industrial Development.",
    seoTitle:
      "Civil & Structural Contractor | Industrial Construction",
    seoDesc:
      "Civil and structural construction services for industrial and commercial facilities, including foundations, concrete works, and structural steel.",
    image: "/projects/factory-bekasi/industrial-2.jpg",
    imageAlt: "Industrial civil and structural construction",
    intro:
      "BBM menangani pekerjaan konstruksi sipil dan struktur untuk mendukung pembangunan serta pengembangan fasilitas industri dan komersial.",
    summary:
      "Lingkup pekerjaan dapat mencakup pondasi, struktur beton, struktur baja, dan pekerjaan infrastruktur pendukung berdasarkan gambar serta spesifikasi teknis proyek.",
    scope: [
      "Foundation, pedestal, dan ground beam",
      "Concrete slab dan pekerjaan struktur beton",
      "Structural steel fabrication dan erection",
      "Pekerjaan struktur bangunan dan fasilitas industri",
      "External works, drainage, dan infrastruktur pendukung",
    ],
    controls: [
      "Koordinasi gambar dan spesifikasi teknis",
      "Surveying dan level control",
      "Pemeriksaan material dan hasil pekerjaan",
      "Koordinasi metode pelaksanaan dan pekerjaan lapangan",
      "Dokumentasi penyelesaian pekerjaan",
    ],
  },

  "mep-engineering": {
    number: "03",
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    category: "Building & Industrial Systems",
    headline: "Supporting Facilities Through Integrated Building Systems.",
    seoTitle:
      "MEP Engineering Contractor | Industrial & Commercial Facilities",
    seoDesc:
      "Mechanical, electrical, and plumbing installation services for industrial and commercial facilities, based on project specifications and requirements.",
    image: "/projects/electrical-1.jpg",
    imageAlt: "Electrical installation and engineering works",
    intro:
      "BBM menangani pekerjaan Mechanical, Electrical & Plumbing (MEP) untuk mendukung kebutuhan utilitas dan operasional bangunan maupun fasilitas industri.",
    summary:
      "Pelaksanaan pekerjaan mencakup koordinasi teknis, instalasi, serta pemeriksaan sistem sesuai lingkup kontrak dan spesifikasi masing-masing proyek.",
    scope: [
      "Electrical installation dan power distribution",
      "Lighting dan electrical equipment installation",
      "Mechanical equipment dan HVAC systems",
      "Plumbing, water supply, dan drainage systems",
      "Instalasi pendukung lainnya sesuai lingkup proyek",
    ],
    controls: [
      "Koordinasi gambar dan kebutuhan instalasi",
      "Pemeriksaan material dan peralatan",
      "Koordinasi jalur instalasi antarbidang",
      "Inspection dan testing sesuai lingkup pekerjaan",
      "Dokumentasi instalasi dan handover",
    ],
  },

  "interior-fit-out": {
    number: "04",
    title: "Interior Fit-Out",
    subtitle: "Pekerjaan Interior",
    category: "Interior & Facility Improvement",
    headline: "Functional Spaces. Considered Finishing.",
    seoTitle:
      "Interior Fit-Out Contractor | Commercial & Industrial",
    seoDesc:
      "Interior fit-out and facility improvement services for commercial and industrial environments, including partitions, ceilings, finishes, and MEP coordination.",
    image: "/projects/factory-bekasi/office-1.jpg",
    imageAlt: "Office interior and facility fit-out",
    intro:
      "BBM menangani pekerjaan interior dan fit-out untuk kebutuhan fasilitas perkantoran, komersial, maupun area pendukung industri.",
    summary:
      "Pekerjaan dilaksanakan dengan memperhatikan fungsi ruang, pemilihan material, kualitas finishing, serta koordinasi dengan instalasi MEP yang terkait.",
    scope: [
      "Partition, ceiling, dan architectural finishes",
      "Flooring dan wall finishing",
      "Joinery dan built-in furniture sesuai kebutuhan",
      "Koordinasi instalasi MEP pada area interior",
      "Pekerjaan finishing dan penyesuaian ruang",
    ],
    controls: [
      "Koordinasi desain dan kebutuhan ruang",
      "Material selection dan pemeriksaan material",
      "Koordinasi pekerjaan interior dan MEP",
      "Quality inspection dan punch list",
      "Final inspection dan project handover",
    ],
  },

  "renovation-modification": {
    number: "05",
    title: "Renovation & Brownfield Works",
    subtitle: "Renovasi dan Modifikasi Fasilitas",
    category: "Facility Upgrade",
    headline: "Improving Existing Facilities with Careful Coordination.",
    seoTitle:
      "Industrial Renovation & Brownfield Contractor Indonesia",
    seoDesc:
      "Renovation, modification, and facility upgrade services for existing industrial and commercial buildings, subject to project scope and site conditions.",
    image: "/projects/factory-bekasi/industrial-3.jpg",
    imageAlt: "Industrial facility renovation and modification",
    intro:
      "BBM mendukung pekerjaan renovasi, modifikasi, dan peningkatan fasilitas eksisting untuk memenuhi kebutuhan perubahan fungsi, kapasitas, maupun kondisi operasional.",
    summary:
      "Pekerjaan pada fasilitas yang sudah beroperasi memerlukan koordinasi kondisi lapangan, aktivitas pengguna fasilitas, akses kerja, dan tahapan pelaksanaan sesuai kebutuhan proyek.",
    scope: [
      "Renovation dan modification pekerjaan bangunan",
      "Perubahan layout dan penyesuaian area fasilitas",
      "Perbaikan dan peningkatan struktur eksisting",
      "Upgrade instalasi dan utilitas sesuai lingkup proyek",
      "Pekerjaan pendukung pengembangan fasilitas",
    ],
    controls: [
      "Existing condition assessment",
      "Scope clarification dan site coordination",
      "Work sequencing dan pengaturan area kerja",
      "Koordinasi dengan aktivitas operasional fasilitas",
      "Pemeriksaan hasil dan dokumentasi pekerjaan",
    ],
  },
} as const;

type CapabilitySlug = keyof typeof capabilities;

/* =================================
   SLUG COMPATIBILITY
================================= */

const slugAliases: Record<string, CapabilitySlug> = {
  "steel-civil-works": "civil-structural-works",
};

function resolveSlug(slug: string): string {
  return slugAliases[slug] || slug;
}

function isCapabilitySlug(slug: string): slug is CapabilitySlug {
  return Object.prototype.hasOwnProperty.call(capabilities, slug);
}

/* =================================
   SEO METADATA
================================= */

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const canonicalSlug = resolveSlug(params.slug);

  if (!isCapabilitySlug(canonicalSlug)) {
    return {
      title: "Capability Not Found | PT Bhaskara Buana Mulya",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const capability = capabilities[canonicalSlug];
  const pageUrl = `${baseUrl}/capabilities/${canonicalSlug}`;

  return {
    title: `${capability.seoTitle} | PT Bhaskara Buana Mulya`,
    description: capability.seoDesc,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${capability.seoTitle} | PT Bhaskara Buana Mulya`,
      description: capability.seoDesc,
      url: pageUrl,
      siteName: "PT Bhaskara Buana Mulya",
      type: "website",
      locale: "id_ID",
      images: [
        {
          url: capability.image,
          alt: capability.imageAlt,
        },
      ],
    },
  };
}

/* =================================
   PAGE
================================= */

export default function CapabilityPage({
  params,
}: {
  params: { slug: string };
}) {
  const canonicalSlug = resolveSlug(params.slug);

  if (!isCapabilitySlug(canonicalSlug)) {
    notFound();
  }

  // Redirect URL lama ke URL canonical.
  if (params.slug !== canonicalSlug) {
    permanentRedirect(`/capabilities/${canonicalSlug}`);
  }

  const capability = capabilities[canonicalSlug];

  const relatedCapabilities = Object.entries(capabilities).filter(
    ([slug]) => slug !== canonicalSlug
  );

  const pageUrl = `${baseUrl}/capabilities/${canonicalSlug}`;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Capabilities",
        item: `${baseUrl}/capabilities`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: capability.title,
        item: pageUrl,
      },
    ],
  };

  return (
    <main className="bg-white">

      {/* STRUCTURED DATA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* HERO */}
      <section
  data-hero-theme="dark"
  className="relative overflow-hidden bg-slate-950 text-white"
>
        <div className="absolute inset-0">
          <Image
            src={capability.image}
            alt={capability.imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
        </div>

        <div className="container-bbm relative z-10 py-24 md:py-32 lg:py-36">

          {/* BREADCRUMB */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/capabilities"
              className="transition hover:text-white"
            >
              Capabilities
            </Link>
            <span>/</span>
            <span className="text-white">{capability.title}</span>
          </div>

          <div className="mt-12 max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Capability / {capability.number}
              </span>
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              {capability.category}
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-tight text-white md:text-6xl lg:text-7xl">
              {capability.title}
            </h1>

            <p className="mt-5 text-sm text-slate-300 md:text-base">
              {capability.subtitle}
            </p>

            <p className="mt-8 max-w-2xl text-xl font-medium leading-relaxed text-white md:text-2xl">
              {capability.headline}
            </p>

            <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-300 md:text-base">
              {capability.intro}
            </p>

            <div className="mt-10 flex flex-wrap gap-5">
              <Link
                href="/contact"
                className="inline-flex items-center gap-4 bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Discuss Your Project
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                href="#scope"
                className="inline-flex items-center text-sm font-medium text-white transition hover:text-emerald-400"
              >
                Explore Scope ↓
              </Link>
            </div>
          </div>

          <div className="mt-20 grid max-w-3xl grid-cols-2 gap-8 border-t border-white/20 pt-7 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Service
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                {capability.title}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Project Focus
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Industrial & Commercial
              </p>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Approach
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Coordinated Execution
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-24 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Service Overview
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              {capability.title}
              <span className="mt-2 block text-slate-400">
                {capability.subtitle}
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-lg leading-8 text-slate-700">
              {capability.intro}
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              {capability.summary}
            </p>
          </div>
        </div>
      </section>

      {/* IMAGE FEATURE */}
      <section className="container-bbm pb-24">
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-200 md:aspect-[21/9]">
          <Image
            src={capability.image}
            alt={capability.imageAlt}
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

          <div className="absolute bottom-7 left-7 right-7 md:bottom-10 md:left-12">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
              PT Bhaskara Buana Mulya
            </span>
            <p className="mt-3 max-w-2xl text-xl font-semibold text-white md:text-3xl">
              {capability.headline}
            </p>
          </div>
        </div>
      </section>

      {/* SCOPE AND CONTROLS */}
      <section id="scope" className="bg-slate-50 py-24 md:py-28">
        <div className="container-bbm">

          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Scope & Execution
            </span>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Scope of Work
              <span className="block text-slate-400">
                & Project Controls.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Setiap pekerjaan dilaksanakan berdasarkan lingkup
              kontrak, gambar, spesifikasi teknis, serta kebutuhan
              masing-masing proyek.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">

            {/* SCOPE */}
            <div className="border border-slate-300 bg-white p-8 md:p-10">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
                    Work Package
                  </span>

                  <h3 className="mt-4 text-2xl font-semibold text-slate-900">
                    Typical Scope of Work
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    Lingkup Pekerjaan
                  </p>
                </div>

                <span className="text-3xl font-light text-slate-200">
                  01
                </span>
              </div>

              <div className="mt-8 border-t border-slate-300">
                {capability.scope.map((item, index) => (
                  <div
                    key={item}
                    className="flex gap-5 border-b border-slate-200 py-5"
                  >
                    <span className="pt-0.5 text-xs font-semibold text-emerald-600">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p className="text-sm leading-7 text-slate-700">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* CONTROLS */}
            <div className="border border-slate-300 bg-white p-8 md:p-10">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
                    Project Management
                  </span>

                  <h3 className="mt-4 text-2xl font-semibold text-slate-900">
                    Project Controls
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    Pengendalian Pelaksanaan
                  </p>
                </div>

                <span className="text-3xl font-light text-slate-200">
                  02
                </span>
              </div>

              <div className="mt-8 border-t border-slate-300">
                {capability.controls.map((item, index) => (
                  <div
                    key={item}
                    className="flex gap-5 border-b border-slate-200 py-5"
                  >
                    <span className="pt-0.5 text-xs font-semibold text-emerald-600">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p className="text-sm leading-7 text-slate-700">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DOCUMENTATION */}
      <section className="container-bbm py-24 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Quality & Documentation
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              Project Documentation
              <span className="block text-slate-400">
                & Compliance.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm leading-8 text-slate-600">
              Dokumentasi teknis dan administrasi proyek
              disiapkan sesuai lingkup kontrak, spesifikasi,
              serta persyaratan klien. Dokumen legalitas dan
              sertifikasi perusahaan disediakan berdasarkan
              status dan dokumen yang berlaku.
            </p>

            <div className="mt-8 grid gap-0 border-t border-slate-300 sm:grid-cols-2">
              {[
                "Dokumen legalitas perusahaan",
                "Dokumen teknis sesuai lingkup proyek",
                "Dokumentasi pemeriksaan pekerjaan",
                "Dokumen penyelesaian dan serah terima",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex gap-4 border-b border-slate-300 py-6"
                >
                  <span className="text-xs font-semibold text-emerald-600">
                    0{index + 1}
                  </span>
                  <p className="text-sm font-medium text-slate-800">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RELATED CAPABILITIES */}
      <section className="bg-slate-50 py-24 md:py-28">
        <div className="container-bbm">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Explore More
              </span>

              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                Related Capabilities
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
                Jelajahi kapabilitas lainnya yang dapat mendukung
                kebutuhan konstruksi dan pengembangan fasilitas.
              </p>
            </div>

            <Link
              href="/capabilities"
              className="inline-flex w-fit items-center gap-3 border-b border-slate-900 pb-2 text-sm font-semibold text-slate-900 transition hover:border-emerald-600 hover:text-emerald-600"
            >
              All Capabilities
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedCapabilities.map(([slug, cap]) => (
              <Link
                key={slug}
                href={`/capabilities/${slug}`}
                className="group flex min-h-[210px] flex-col border border-slate-300 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-600 hover:shadow-lg"
              >
                <span className="text-xs font-semibold tracking-[0.16em] text-emerald-600">
                  {cap.number}
                </span>

                <h3 className="mt-7 text-lg font-semibold leading-snug text-slate-900">
                  {cap.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {cap.subtitle}
                </p>

                <div className="mt-auto flex items-center justify-between pt-7">
                  <span className="text-xs font-medium text-slate-700">
                    Explore Service
                  </span>

                  <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-950 text-white">
        <div className="container-bbm py-20 md:py-28">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Start a Conversation
              </span>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
                Discuss Your
                <span className="block text-slate-400">
                  Next Project.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-8 text-slate-300">
                Memiliki kebutuhan pekerjaan konstruksi atau
                engineering? Diskusikan lingkup pekerjaan,
                kebutuhan teknis, dan rencana pelaksanaan
                bersama tim PT Bhaskara Buana Mulya.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex w-fit shrink-0 items-center gap-5 bg-emerald-600 px-8 py-5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              Konsultasikan Proyek Anda
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mt-16 border-t border-white/15 pt-7">
            <Link
              href="/capabilities"
              className="text-xs font-medium text-slate-400 transition hover:text-emerald-400"
            >
              ← Back to All Capabilities
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
