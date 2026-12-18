
import "./globals.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Script from "next/script";

const baseUrl = "https://bhaskara-lqtk.vercel.app";
const organizationId = `${baseUrl}#organization`;
const websiteId = `${baseUrl}#website`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "GeneralContractor",
        "@id": organizationId,
        name: "PT Bhaskara Buana Mulya",
        legalName: "PT Bhaskara Buana Mulya",
        url: baseUrl,

        // Pastikan file logo ini benar-benar tersedia di /public.
        logo: `${baseUrl}/logo-bbm.png`,
        image: `${baseUrl}/logo-bbm.png`,

        description:
          "PT Bhaskara Buana Mulya adalah perusahaan General Contractor & Engineering yang menangani pekerjaan konstruksi sipil, struktur, Mechanical, Electrical & Plumbing (MEP), serta interior untuk proyek industri dan komersial.",

        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Jl. Raya Kedaung, RT.002/RW.004, Cimuning",
          addressLocality: "Bekasi",
          addressRegion: "Jawa Barat",
          postalCode: "17155",
          addressCountry: "ID",
        },

        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+62-21-3871-6066",
          contactType: "Project Inquiry",
          availableLanguage: ["Indonesian", "English"],
        },

        areaServed: [
          {
            "@type": "AdministrativeArea",
            name: "Bekasi",
          },
          {
            "@type": "AdministrativeArea",
            name: "Jabodetabek",
          },
          {
            "@type": "Country",
            name: "Indonesia",
          },
        ],

        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Construction & Engineering Services",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "General Contracting",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Mechanical, Electrical & Plumbing (MEP)",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Civil & Structural Works",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Interior Fit-Out",
              },
            },
          ],
        },

        sameAs: [],
      },

      {
        "@type": "WebSite",
        "@id": websiteId,
        url: baseUrl,
        name: "PT Bhaskara Buana Mulya",
        publisher: {
          "@id": organizationId,
        },
        inLanguage: "id-ID",
      },
    ],
  };

  return (
    <html lang="id">
      <head>
        <Script
          id="global-business-schema"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      </head>

      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
