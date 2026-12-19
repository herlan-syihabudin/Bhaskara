import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Industries We Serve | PT Bhaskara Buana Mulya",
  description:
    "Engineering, general contracting and construction solutions for industrial, manufacturing, logistics and commercial facilities in Indonesia.",
  keywords: [
    "industrial construction Indonesia",
    "general contractor Bekasi",
    "manufacturing construction",
    "warehouse construction Indonesia",
    "industrial engineering",
    "MEP contractor Indonesia",
    "PT Bhaskara Buana Mulya",
  ],
};

const industries = [
  {
    number: "01",
    title: "Manufacturing",
    anchor: "manufacturing-facilities",
    subtitle: "Industrial & Production Facilities",
    description:
      "Supporting manufacturing environments through coordinated construction, civil and structural works, engineering installations and facility improvements. Our approach considers operational requirements, technical specifications and site conditions.",
    scope: [
      "Factory & production facilities",
      "Process support buildings",
      "Plant modification & expansion",
      "Industrial utility infrastructure",
    ],
    image: "/projects/factory-bekasi/overview-knt21.jpg",
    alt: "Industrial manufacturing facility construction",
  },
  {
    number: "02",
    title: "Warehousing & Logistics",
    anchor: "warehousing-logistics",
    subtitle: "Distribution & Storage Infrastructure",
    description:
      "Construction and engineering works for warehouse, distribution and logistics facilities, integrating building structures, civil infrastructure and supporting mechanical and electrical systems.",
    scope: [
      "Warehouse & distribution centers",
      "Steel structure & building works",
      "Loading and docking facilities",
      "Electrical and mechanical installations",
    ],
    image: "/projects/factory-bekasi/industrial-2.jpg",
    alt: "Industrial warehouse and structural construction",
  },
  {
    number: "03",
    title: "Commercial Facilities",
    anchor: "commercial-facilities",
    subtitle: "Office & Business Environments",
    description:
      "Construction, engineering and interior works for commercial environments, with attention to functionality, building services coordination, finishing quality and operational requirements.",
    scope: [
      "Office & commercial buildings",
      "Retail and business facilities",
      "Interior fit-out & refurbishment",
      "Building services coordination",
    ],
    image: "/projects/factory-bekasi/office-1.jpg",
    alt: "Commercial office interior construction",
  },
  {
    number: "04",
    title: "Institutional Facilities",
    anchor: "institutional-facilities",
    subtitle: "Public & Institutional Infrastructure",
    description:
      "Selected construction and engineering requirements for institutional and public facilities, with consideration for project specifications, administrative requirements and applicable technical standards.",
    scope: [
      "Educational facilities",
      "Healthcare-related buildings",
      "Institutional infrastructure",
      "Renovation and system upgrades",
    ],
    image: "/projects/industrial-1.jpg",
    alt: "Institutional construction and engineering works",
  },
];

const delivery = [
  {
    number: "01",
    title: "Engineering & Planning",
    description:
      "Understanding project requirements, technical drawings, specifications, work packages and execution methodology.",
  },
  {
    number: "02",
    title: "Procurement & Coordination",
    description:
      "Coordinating materials, equipment, subcontractors, workforce and project resources in accordance with project requirements.",
  },
  {
    number: "03",
    title: "Construction & Execution",
    description:
      "Managing site activities, technical coordination, construction progress and field supervision throughout execution.",
  },
  {
    number: "04",
    title: "Quality & Handover",
    description:
      "Supporting inspections, completion activities, documentation and project handover within the agreed scope.",
  },
];

export default function IndustriesPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section className="border-b border-slate-300">
        <div className="container-bbm pb-16 pt-24 sm:pb-20 sm:pt-32 lg:pt-36">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-emerald-600" />
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Industries We Serve
                </p>
              </div>

              <h1 className="mt-8 max-w-4xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-7xl">
                Building Across
                <span className="block text-slate-400">
                  Industries.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                Engineering and construction solutions
                for industrial, manufacturing, logistics
                and commercial environments.
              </p>
            </div>

            <div className="border-l border-slate-300 pl-6 lg:col-span-4 lg:pb-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Our Focus
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                PT Bhaskara Buana Mulya delivers
                construction and engineering services
                through coordinated project execution,
                technical understanding and disciplined
                site management.
              </p>

              <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-slate-900">
                Bekasi, Indonesia
              </p>
            </div>

          </div>

          {/* HERO IMAGE */}
          <div className="group relative mt-16 aspect-[16/8] overflow-hidden bg-slate-200 sm:mt-20">
            <Image
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt="Industrial construction project by PT Bhaskara Buana Mulya"
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-1000 group-hover:scale-[1.025]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                Engineering & Construction
              </p>
              <p className="mt-3 text-xl font-medium text-white sm:text-2xl">
                Supporting Industrial Development
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-3">
            <p className="text-xs text-slate-500">
              Industrial Project Documentation
            </p>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
              PT Bhaskara Buana Mulya
            </p>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Our Industry Expertise
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Understanding the Environment We Build For.
            </h2>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-9 text-slate-700">
              Every industry operates with different
              technical requirements, operational
              priorities and facility characteristics.
              Successful project delivery begins with
              understanding these differences.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              At PT Bhaskara Buana Mulya, our work
              encompasses general contracting, civil
              and structural construction, mechanical,
              electrical and plumbing installations,
              as well as interior and fit-out works.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              We approach each project according to
              its contractual scope, engineering
              requirements, site conditions and
              operational considerations.
            </p>
          </div>

        </div>
      </section>

      {/* INDUSTRY PORTFOLIO */}
      <section
        id="industry-portfolio"
        className="scroll-mt-24 border-y border-slate-300 bg-slate-50"
      >
        <div className="container-bbm py-20 sm:py-28 lg:py-32">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Sectors & Applications
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                Industries We Work Across.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-slate-600">
              Our capabilities support a range of
              construction and engineering requirements
              across different facility environments.
            </p>

          </div>

          <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-28">

            {industries.map((industry, index) => (
              <article
                key={industry.number}
                id={industry.anchor}
                className="grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:items-center lg:gap-14"
              >

                {/* IMAGE */}
                <div
                  className={`relative aspect-[5/4] overflow-hidden bg-slate-200 lg:col-span-7 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={industry.image}
                    alt={industry.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />

                  <div className="absolute left-5 top-5 bg-white px-4 py-3">
                    <span className="text-xs font-semibold tracking-[0.16em] text-slate-900">
                      SECTOR {industry.number}
                    </span>
                  </div>
                </div>

                {/* CONTENT */}
                <div
                  className={`lg:col-span-5 ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >

                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
                    {industry.subtitle}
                  </p>

                  <h3 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {industry.title}
                  </h3>

                  <p className="mt-6 text-sm leading-8 text-slate-600">
                    {industry.description}
                  </p>

                  <div className="mt-8 border-t border-slate-300 pt-6">

                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Typical Project Scope
                    </p>

                    <ul className="mt-5 space-y-4">
                      {industry.scope.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm text-slate-700"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-emerald-600" />
                          {item}
                        </li>
                      ))}
                    </ul>

                  </div>

                </div>

              </article>
            ))}

          </div>

        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Integrated Capabilities
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              One Coordinated Approach.
              <span className="block text-slate-400">
                Multiple Disciplines.
              </span>
            </h2>

            <p className="mt-7 text-sm leading-8 text-slate-600">
              Project requirements often involve
              multiple construction disciplines.
              Our contracting approach considers
              the coordination of engineering,
              procurement and site execution
              within the agreed project scope.
            </p>

            <Link
              href="/capabilities"
              className="mt-9 inline-flex items-center border-b border-slate-900 pb-2 text-sm font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-600"
            >
              Explore Our Capabilities
              <span className="ml-5">→</span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">

            {[
              {
                number: "01",
                title: "General Contracting",
                description: "Main contractor coordination and construction management.",
                href: "/capabilities/general-contracting",
              },
              {
                number: "02",
                title: "Civil & Structural",
                description: "Civil infrastructure, concrete and structural works.",
                href: "/capabilities/civil-structural-works",
              },
              {
                number: "03",
                title: "Mechanical & Electrical",
                description: "Mechanical, electrical and plumbing installations.",
                href: "/capabilities/mep-engineering",
              },
              {
                number: "04",
                title: "Interior & Fit-Out",
                description: "Interior construction, finishing and facility improvements.",
                href: "/capabilities/interior-fit-out",
              },
              {
                number: "05",
                title: "Renovation & Brownfield",
                description: "Facility modification and upgrade works.",
                href: "/capabilities/renovation-modification",
              },
            ].map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group grid grid-cols-[48px_1fr] gap-4 border-t border-slate-300 py-7 transition-colors hover:border-emerald-600"
              >
                <span className="text-sm font-semibold text-emerald-600">
                  {item.number}
                </span>

                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold text-slate-950 transition-colors group-hover:text-emerald-600">
                      {item.title}
                    </h3>

                    <span
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-lg text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-emerald-600"
                    >
                      →
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}

          </div>

        </div>
      </section>

      {/* EXECUTION */}
      <section className="bg-slate-950 text-white">

        <div className="container-bbm py-20 sm:py-28 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Project Delivery
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
                From Engineering
                <span className="block text-slate-400">
                  to Execution.
                </span>
              </h2>

              <p className="mt-7 text-sm leading-8 text-slate-300">
                A coordinated execution approach
                designed around project requirements,
                technical specifications and
                operational considerations.
              </p>

              <div className="relative mt-10 aspect-[5/4] overflow-hidden bg-slate-800">
                <Image
                  src="/projects/factory-bekasi/industrial-3.jpg"
                  alt="Industrial construction execution"
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover"
                />
              </div>

            </div>

            <div className="lg:col-span-6 lg:col-start-7">

              {delivery.map((item) => (
                <div
                  key={item.number}
                  className="grid grid-cols-[48px_1fr] gap-4 border-t border-white/20 py-8"
                >

                  <span className="text-sm font-semibold text-emerald-400">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {item.title}
                    </h3>

                    <p className="mt-4 text-sm leading-8 text-slate-400">
                      {item.description}
                    </p>
                  </div>

                </div>
              ))}

            </div>

          </div>

        </div>
      </section>

      {/* PROJECT DOCUMENTATION */}
      <section className="container-bbm py-20 sm:py-28">

        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Project Experience
            </p>

            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Built Through Project Execution.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-8 text-slate-600">
              Explore selected project documentation
              and gain further insight into our
              construction and engineering activities.
            </p>

            <Link
              href="/projects"
              className="mt-6 inline-flex items-center border-b border-slate-900 pb-2 text-sm font-semibold text-slate-900 hover:text-emerald-600"
            >
              View Selected Projects
              <span className="ml-5">→</span>
            </Link>
          </div>

        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">

          <div className="relative aspect-[5/3] overflow-hidden bg-slate-200">
            <Image
              src="/projects/electrical-1.jpg"
              alt="Electrical engineering project documentation"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="relative aspect-[5/3] overflow-hidden bg-slate-200">
            <Image
              src="/projects/factory-bekasi/industrial-2.jpg"
              alt="Industrial structural construction documentation"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

        </div>

        <p className="mt-4 text-xs leading-6 text-slate-500">
          Project references and documentation are presented
          subject to applicable confidentiality obligations
          and client permissions.
        </p>

      </section>

      {/* CLOSING */}
      <section className="relative overflow-hidden border-t border-slate-800 bg-slate-950 text-white">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="container-bbm relative py-20 sm:py-28 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Start a Conversation
              </p>

              <h2 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Let's Discuss Your Next Project.
              </h2>

              <p className="mt-7 max-w-xl text-sm leading-8 text-slate-300">
                Connect with PT Bhaskara Buana Mulya
                to discuss your construction,
                engineering and industrial
                procurement requirements.
              </p>

            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">

              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center bg-emerald-600 px-8 py-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 sm:w-auto"
              >
                Discuss Your Project
                <span className="ml-6">→</span>
              </Link>

            </div>

          </div>

          <div className="mt-20 border-t border-white/15 pt-7">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
              PT Bhaskara Buana Mulya
              <span className="mx-3 text-emerald-400">/</span>
              Engineering & Construction
            </p>
          </div>

        </div>
      </section>

    </main>
  );
}
