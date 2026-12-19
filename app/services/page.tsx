
import type { Metadata } from "next";

import ServicesHero from "@/components/services/ServicesHero";
import ServiceList from "@/components/services/ServiceList";
import CallToAction from "@/components/home/CallToAction";
import DeliveryModel from "@/components/services/DeliveryModel";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

const pageUrl = `${baseUrl}/services`;
const organizationId = `${baseUrl}/#organization`;
const websiteId = `${baseUrl}/#website`;

const services = [
  {
    id: "general-contracting",
    name: "General Contracting",
    description:
      "Layanan kontraktor umum yang mencakup koordinasi perencanaan, pengadaan, pelaksanaan pekerjaan, pengawasan lapangan, dan penyelesaian proyek sesuai lingkup kontrak.",
  },
  {
    id: "mep-engineering",
    name: "Mechanical, Electrical & Plumbing (MEP)",
    description:
      "Pekerjaan mekanikal, elektrikal, dan plumbing yang meliputi instalasi serta koordinasi sistem sesuai kebutuhan teknis dan lingkup proyek.",
  },
  {
    id: "civil-structural",
    name: "Civil & Structural Works",
    description:
      "Pekerjaan sipil dan struktur yang mencakup pondasi, beton, struktur baja, serta pekerjaan pendukung fasilitas industri dan komersial.",
  },
  {
    id: "interior-fitout",
    name: "Interior Fit-Out",
    description:
      "Pekerjaan interior dan fit-out yang mencakup partisi, plafon, finishing, serta koordinasi instalasi MEP sesuai kebutuhan proyek.",
  },
];

export const metadata: Metadata = {
  title: "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
  description:
    "PT Bhaskara Buana Mulya menyediakan layanan General Contracting, Civil & Structural, Mechanical, Electrical & Plumbing (MEP), serta Interior Fit-Out untuk proyek industri dan komersial.",

  alternates: {
    canonical: pageUrl,
  },

  openGraph: {
    title: "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
    description:
      "Layanan konstruksi dan engineering untuk kebutuhan proyek industri dan komersial oleh PT Bhaskara Buana Mulya.",
    url: pageUrl,
    siteName: "PT Bhaskara Buana Mulya",
    locale: "id_ID",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
    description:
      "Layanan konstruksi dan engineering untuk proyek industri dan komersial.",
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
        name: "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
        description:
          "Informasi layanan konstruksi dan engineering PT Bhaskara Buana Mulya.",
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
