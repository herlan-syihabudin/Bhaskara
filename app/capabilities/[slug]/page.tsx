
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";

/* ===============================
   DATA SOURCE
================================ */

const baseUrl = "https://bhaskara-lqtk.vercel.app";

const capabilities = {
  "general-contracting": {
    title: "General Contracting",
    subtitle: "Kontraktor Umum",
    seoTitle: "General Contractor Indonesia | Industrial & Commercial Projects",
    seoDesc:
      "General contracting services for industrial and commercial projects in Indonesia, supported by project planning, engineering coordination, procurement, and site execution.",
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
    title: "Civil & Structural Works",
    subtitle: "Pekerjaan Sipil dan Struktur",
    seoTitle: "Civil & Structural Contractor | Industrial Construction",
    seoDesc:
      "Civil and structural construction services for industrial and commercial facilities, including foundations, concrete works, and structural steel.",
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
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    seoTitle: "MEP Engineering Contractor | Industrial & Commercial Facilities",
    seoDesc:
      "Mechanical, electrical, and plumbing installation services for industrial and commercial facilities, based on project specifications and requirements.",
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
    title: "Interior Fit-Out",
    subtitle: "Pekerjaan Interior",
    seoTitle: "Interior Fit-Out Contractor | Commercial & Industrial",
    seoDesc:
      "Interior fit-out and facility improvement services for commercial and industrial environments, including partitions, ceilings, finishes, and MEP coordination.",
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
    title: "Renovation & Brownfield Works",
    subtitle: "Renovasi dan Modifikasi Fasilitas",
    seoTitle: "Industrial Renovation & Brownfield Contractor Indonesia",
    seoDesc:
      "Renovation, modification, and facility upgrade services for existing industrial and commercial buildings, subject to project scope and site conditions.",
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
};

/* ===============================
   SLUG COMPATIBILITY
================================ */

// Menjaga URL lama tetap dapat diakses.
const slugAliases: Record<string, string> = {
  "steel-civil-works": "civil-structural-works",
};

function resolveSlug(slug: string) {
  return slugAliases[slug] || slug;
}

/* ===============================
   SEO METADATA
================================ */

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const canonicalSlug = resolveSlug(params.slug);
  const capability =
    capabilities[canonicalSlug as keyof typeof capabilities];

  if (!capability) {
    return {
      title: "Capability Not Found | PT Bhaskara Buana Mulya",
    };
  }

  return {
    title: `${capability.seoTitle} | PT Bhaskara Buana Mulya`,
    description: capability.seoDesc,
    alternates: {
      canonical: `${baseUrl}/capabilities/${canonicalSlug}`,
    },
    openGraph: {
      title: `${capability.seoTitle} | PT Bhaskara Buana Mulya`,
      description: capability.seoDesc,
      url: `${baseUrl}/capabilities/${canonicalSlug}`,
      type: "website",
      locale: "id_ID",
    },
  };
}

/* ===============================
   PAGE
================================ */

export default function CapabilityPage({
  params,
}: {
  params: { slug: string };
}) {
  const canonicalSlug = resolveSlug(params.slug);

  const capability =
    capabilities[canonicalSlug as keyof typeof capabilities];

  if (!capability) return notFound();

  const capabilityLinks = Object.entries(capabilities).filter(
    ([key]) => key !== canonicalSlug
  );

  const pageUrl = `${baseUrl}/capabilities/${canonicalSlug}`;

  return (
    <>
      {/* BREADCRUMB SCHEMA */}
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Capabilities",
                item: `${baseUrl}/capabilities`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: capability.title,
                item: pageUrl,
              },
            ],
          }),
        }}
      />

      <section className="bg-white">
        <div className="container-bbm py-28">

          {/* BREADCRUMB */}
          <div className="text-sm text-gray-500">
            <Link
              href="/capabilities"
              className="hover:underline"
            >
              Capabilities
            </Link>

            <span className="mx-2">/</span>

            <span className="text-gray-700">
              {capability.title}
            </span>
          </div>

          {/* HEADER */}
          <div className="mt-6 max-w-3xl">
            <span className="badge">
              CAPABILITY • KAPABILITAS
            </span>

            <h1 className="mt-4">
              {capability.title}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {capability.subtitle}
            </p>

            <p className="mt-6 text-lg text-gray-800 leading-relaxed">
              {capability.intro}
            </p>

            <p className="mt-4 text-sm text-gray-600 leading-relaxed">
              {capability.summary}
            </p>
          </div>

          {/* OVERVIEW MATRIX */}
          <div className="mt-16 grid gap-10 md:grid-cols-2 max-w-5xl">

            <div className="card p-8">
              <h2 className="text-lg font-semibold">
                Typical Scope of Work
              </h2>

              <p className="mt-2 text-xs text-gray-500">
                Lingkup Pekerjaan
              </p>

              <ul className="mt-5 space-y-3 text-sm text-gray-700">
                {capability.scope.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-8">
              <h2 className="text-lg font-semibold">
                Project Controls
              </h2>

              <p className="mt-2 text-xs text-gray-500">
                Pengendalian Pelaksanaan
              </p>

              <ul className="mt-5 space-y-3 text-sm text-gray-700">
                {capability.controls.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* PROJECT DOCUMENTATION */}
          <div className="mt-16 card p-8 max-w-5xl">
            <h2 className="text-lg font-semibold">
              Project Documentation & Compliance
            </h2>

            <p className="mt-4 text-sm text-gray-600 leading-relaxed">
              Dokumentasi teknis dan administrasi proyek
              disiapkan sesuai lingkup kontrak, spesifikasi,
              serta persyaratan klien. Dokumen legalitas dan
              sertifikasi perusahaan disediakan berdasarkan
              status dan dokumen yang berlaku.
            </p>

            <ul className="mt-5 grid gap-3 text-sm text-gray-700 md:grid-cols-2">
              <li>• Dokumen legalitas perusahaan</li>
              <li>• Dokumen teknis sesuai lingkup proyek</li>
              <li>• Dokumentasi pemeriksaan pekerjaan</li>
              <li>• Dokumen penyelesaian dan serah terima</li>
            </ul>
          </div>

          {/* RELATED CAPABILITIES */}
          <div className="mt-20 max-w-5xl">
            <h2 className="text-lg font-semibold">
              Related Capabilities
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Kapabilitas lain yang mendukung pelaksanaan proyek.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {capabilityLinks.map(([slug, cap]) => (
                <Link
                  key={slug}
                  href={`/capabilities/${slug}`}
                  className="card p-6 hover:shadow-md hover:-translate-y-0.5 transition"
                >
                  <h3 className="text-sm font-semibold">
                    {cap.title}
                  </h3>

                  <p className="mt-2 text-xs text-gray-600">
                    {cap.intro}
                  </p>

                  <span className="mt-4 inline-block text-xs font-medium">
                    View details →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-20 max-w-3xl border-t border-gray-200 pt-10">
            <h2 className="text-xl font-semibold">
              Discuss Your Project
            </h2>

            <p className="mt-4 text-sm text-gray-600 leading-relaxed">
              Memiliki kebutuhan pekerjaan konstruksi atau
              engineering? Diskusikan lingkup pekerjaan,
              kebutuhan teknis, dan rencana pelaksanaan
              bersama tim BBM.
            </p>

            <Link
              href="/contact"
              className="inline-block mt-5 text-sm font-medium text-gray-900 border-b border-gray-900 hover:opacity-80 transition"
            >
              Konsultasikan Proyek Anda →
            </Link>
          </div>

        </div>
      </section>
    </>
  );
}
