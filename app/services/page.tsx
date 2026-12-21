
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
  "PT Bhaskara Buana Mulya menyediakan layanan General Contracting, Civil & Structural Construction, Electrical & Mechanical Installation, Interior Fit-Out & Renovation, serta Industrial Supply & Procurement untuk proyek industri dan komersial.";

const services = [
  {
    id: "general-contracting",
    name: "General Contracting",
    description:
      "Layanan kontraktor umum yang mencakup koordinasi pekerjaan, tenaga kerja, material, pengendalian lapangan, hingga penyelesaian dan serah terima proyek sesuai lingkup kontrak.",
  },
  {
    id: "civil-structural-works",
    name: "Civil & Structural Works",
    description:
      "Pekerjaan konstruksi sipil dan struktur yang mencakup persiapan lahan, pondasi, pekerjaan beton, struktur baja, serta infrastruktur pendukung fasilitas industri dan komersial.",
  },
  {
    id: "electrical-mechanical-installation",
    name: "Electrical & Mechanical Installation",
    description:
      "Pekerjaan instalasi elektrikal, mekanikal, dan plumbing untuk mendukung kebutuhan utilitas, operasional, serta infrastruktur bangunan dan fasilitas industri.",
  },
  {
    id: "interior-fit-out-renovation",
    name: "Interior Fit-Out & Renovation",
    description:
      "Pekerjaan interior, fit-out, renovasi, dan modifikasi fasilitas yang mencakup partisi, plafon, finishing, penyesuaian ruang, serta peningkatan fungsi bangunan.",
  },
  {
    id: "industrial-supply-procurement",
    name: "Industrial Supply & Procurement",
    description:
      "Penyediaan dan pengadaan material, perlengkapan elektrikal, komponen teknis, serta kebutuhan pendukung proyek berdasarkan spesifikasi dan kebutuhan operasional klien.",
  },
];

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
        mainEntity: services.map((service) => ({
          "@id": `${pageUrl}#${service.id}`,
        })),
      },

      ...services.map((service) => ({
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

      <ServiceList />

      <DeliveryModel />

      <CallToAction />
    </>
  );
}
