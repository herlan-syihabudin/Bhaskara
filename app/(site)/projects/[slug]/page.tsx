
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { projects } from "@/lib/projectsData";
import ProjectClient from "./ProjectClient";

/* =================================
   CONFIGURATION
================================= */

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

const organizationId = `${baseUrl}/#organization`;

function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

function getAbsoluteImageUrl(src: string) {
  return new URL(src, `${baseUrl}/`).toString();
}

/* =================================
   SEO METADATA
================================= */

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const project = getProject(params.slug);

  if (!project) {
    return {
      title: "Project Not Found | PT Bhaskara Buana Mulya",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalUrl = `${baseUrl}/projects/${project.slug}`;
  const firstImage = project.images?.[0];

  const imageUrl = firstImage?.src
    ? getAbsoluteImageUrl(firstImage.src)
    : undefined;

  const title = `${project.title} | PT Bhaskara Buana Mulya`;

  const description =
    project.desc ||
    `${project.title} - Selected construction and engineering project experience by PT Bhaskara Buana Mulya.`;

  return {
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: "PT Bhaskara Buana Mulya",
      title,
      description,
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            alt: firstImage?.alt || project.title,
          },
        ],
      }),
    },

    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl && {
        images: [imageUrl],
      }),
    },
  };
}

/* =================================
   PAGE - SERVER COMPONENT
================================= */

export default function ProjectDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const project = getProject(params.slug);

  if (!project) {
    notFound();
  }

  const canonicalUrl = `${baseUrl}/projects/${project.slug}`;

  /* =================================
     PROJECT IMAGES
  ================================= */

  const projectImages = (project.images || [])
    .filter((img) => Boolean(img.src))
    .map((img) => ({
      "@type": "ImageObject",
      url: getAbsoluteImageUrl(img.src),
      caption: img.alt || project.title,
    }));

  /* =================================
     JSON-LD SCHEMA
  ================================= */

  const schema = {
    "@context": "https://schema.org",

    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: `${project.title} | PT Bhaskara Buana Mulya`,
        description: project.desc,
        isPartOf: {
          "@id": `${baseUrl}/#website`,
        },
        about: {
          "@id": `${canonicalUrl}#project`,
        },
        publisher: {
          "@id": organizationId,
        },
        breadcrumb: {
          "@id": `${canonicalUrl}#breadcrumb`,
        },
        primaryImageOfPage: projectImages[0]
          ? {
              "@id": `${canonicalUrl}#primaryimage`,
            }
          : undefined,
      },

      ...(projectImages[0]
        ? [
            {
              "@type": "ImageObject",
              "@id": `${canonicalUrl}#primaryimage`,
              url: projectImages[0].url,
              caption: projectImages[0].caption,
            },
          ]
        : []),

      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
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
            name: "Projects",
            item: `${baseUrl}/projects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: canonicalUrl,
          },
        ],
      },

      {
        "@type": "CreativeWork",
        "@id": `${canonicalUrl}#project`,
        name: project.title,
        description: project.overview || project.desc,
        url: canonicalUrl,

        creator: {
          "@id": organizationId,
        },

        publisher: {
          "@id": organizationId,
        },

        about: [
          project.category,
          "Construction",
          "Engineering",
        ].filter(Boolean),

        image: projectImages.map((img) => img.url),

        keywords: [
          project.category,
          project.role,
          "Construction",
          "Engineering",
          "PT Bhaskara Buana Mulya",
        ].filter(Boolean),
      },
    ],
  };

  /* =================================
     SAFE JSON-LD
  ================================= */

  const safeSchema = JSON.stringify(schema).replace(
    /</g,
    "\\u003c"
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeSchema,
        }}
      />

      <ProjectClient project={project} />
    </>
  );
}
