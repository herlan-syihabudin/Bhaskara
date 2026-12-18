
import type { Metadata } from "next";
import ServicesHero from "@/components/services/ServicesHero";
import ServiceList from "@/components/services/ServiceList";
import CallToAction from "@/components/home/CallToAction";
import DeliveryModel from "@/components/services/DeliveryModel";

const baseUrl = "https://bhaskara-lqtk.vercel.app";

export const metadata: Metadata = {
  title:
    "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
  description:
    "PT Bhaskara Buana Mulya menyediakan layanan General Contractor, Civil & Structural, Mechanical, Electrical & Plumbing (MEP), serta Interior Works untuk proyek industri dan komersial.",
  alternates: {
    canonical: `${baseUrl}/services`,
  },
  openGraph: {
    title:
      "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
    description:
      "Layanan konstruksi dan engineering PT Bhaskara Buana Mulya untuk kebutuhan proyek industri dan komersial.",
    url: `${baseUrl}/services`,
    locale: "id_ID",
    type: "website",
  },
};

export default function ServicesPage() {
  const organizationId = `${baseUrl}/#organization`;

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
        "Pekerjaan sipil dan struktur yang mencakup pekerjaan pondasi, beton, struktur baja, serta pekerjaan pendukung fasilitas industri dan komersial.",
    },
    {
      id: "interior-fitout",
      name: "Interior Fit-Out",
      description:
        "Pekerjaan interior dan fit-out yang mencakup partisi, plafon, finishing, serta koordinasi instalasi MEP sesuai kebutuhan proyek.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${baseUrl}/services#webpage`,
        url: `${baseUrl}/services`,
        name: "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya",
        description:
          "Informasi layanan konstruksi dan engineering PT Bhaskara Buana Mulya.",
        inLanguage: "id-ID",
        isPartOf: {
          "@id": `${baseUrl}/#website`,
        },
        about: {
          "@id": organizationId,
        },
      },
      ...services.map((service) => ({
        "@type": "Service",
        "@id": `${baseUrl}/services#${service.id}`,
        name: service.name,
        serviceType: service.name,
        provider: {
          "@id": organizationId,
        },
        areaServed: {
          "@type": "Country",
          name: "Indonesia",
        },
        description: service.description,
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
