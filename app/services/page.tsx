```tsx
import type { Metadata } from "next";

import ServicesHero from "@/components/services/ServicesHero";
import ServiceList from "@/components/services/ServiceList";
import DeliveryModel from "@/components/services/DeliveryModel";
import CallToAction from "@/components/home/CallToAction";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

const pageUrl = `${baseUrl}/services`;
const organizationId = `${baseUrl}/#organization`;
const websiteId = `${baseUrl}/#website`;

const pageTitle =
  "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya";

const pageDescription =
  "PT Bhaskara Buana Mulya menangani pekerjaan konstruksi, sipil dan struktur, instalasi elektrikal dan mekanikal, renovasi, serta pengadaan kebutuhan industri.";

export const SERVICES_CATALOG = [
  {
    id: "general-contracting",
    code: "01",
    name: "General Contracting",
    description:
      "Koordinasi pelaksanaan pekerjaan proyek, mulai dari persiapan, pengadaan material, pengaturan tenaga kerja, hingga penyelesaian sesuai lingkup pekerjaan.",
  },
  {
    id: "civil-structural-works",
    code: "02",
    name: "Civil & Structural Works",
    description:
      "Pekerjaan sipil dan struktur untuk pembangunan maupun pengembangan fasilitas, termasuk pondasi, beton bertulang, struktur baja, dan pekerjaan bangunan.",
  },
  {
    id: "electrical-mechanical-installation",
    code: "03",
    name: "Electrical & Mechanical Installation",
    description:
      "Pengadaan dan pemasangan sistem pencahayaan, instalasi listrik, panel distribusi, jalur kabel, serta pekerjaan mekanikal dan plumbing sesuai kebutuhan fasilitas.",
  },
  {
    id: "interior-fit-out-renovation",
    code: "04",
    name: "Interior Fit-Out & Renovation",
    description:
      "Pekerjaan penataan dan renovasi ruang kerja maupun area operasional, meliputi partisi, plafon, lantai, finishing, dan penyesuaian ruang.",
  },
  {
    id: "industrial-supply-procurement",
    code: "05",
    name: "Industrial Supply & Procurement",
    description:
      "Pengadaan material, perlengkapan elektrikal, komponen teknis, dan kebutuhan proyek berdasarkan spesifikasi serta kebutuhan di lapangan.",
  },
] as const;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    siteName: "PT Bhaskara Buana Mulya",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

export default function ServicesPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: pageTitle,
        description: pageDescription,
        inLanguage: "id-ID",
        isPartOf: {
          "@id": websiteId,
        },
        about: {
          "@id": organizationId,
        },
        mainEntity: SERVICES_CATALOG.map((service) => ({
          "@id": `${pageUrl}#${service.id}`,
        })),
      },
      ...SERVICES_CATALOG.map((service) => ({
        "@type": "Service",
        "@id": `${pageUrl}#${service.id}`,
        name: service.name,
        serviceType: service.name,
        description: service.description,
        provider: {
          "@id": organizationId,
        },
        areaServed: {
          "@type": "Country",
          name: "Indonesia",
        },
      })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ServicesHero />

      <ServiceList items={SERVICES_CATALOG} />

      <DeliveryModel />

      <CallToAction />
    </>
  );
}
```
