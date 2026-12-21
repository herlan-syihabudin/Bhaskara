import type { Metadata } from "next";

import ServicesHero from "@/components/services/ServicesHero";
import ServiceList, { SERVICES } from "@/components/services/ServiceList";
import DeliveryModel from "@/components/services/DeliveryModel";
import CallToAction from "@/components/home/CallToAction";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

const pageUrl = `${baseUrl}/services`;
const organizationId = `${baseUrl}/#organization`;
const websiteId = `${baseUrl}/#website`;

const pageTitle = "Layanan Konstruksi & Engineering | PT Bhaskara Buana Mulya";

const pageDescription =
  "General contracting, sipil & struktur, instalasi MEP, interior fit-out & renovasi, serta pengadaan industri untuk fasilitas komersial dan pabrik.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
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
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        mainEntity: SERVICES.map((service) => ({
          "@id": `${pageUrl}#${service.id}`,
        })),
      },
      ...SERVICES.map((service) => ({
        "@type": "Service",
        "@id": `${pageUrl}#${service.id}`,
        name: service.name,
        serviceType: service.name,
        description: service.description,
        provider: { "@id": organizationId },
        areaServed: { "@type": "Country", name: "Indonesia" },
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
      <ServiceList items={SERVICES} />
      <DeliveryModel />
      <CallToAction />
    </>
  );
}
