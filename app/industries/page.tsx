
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

const capabilities = [
  {
    number: "01",
    title: "General Contracting",
    description:
      "Main contractor coordination and construction management.",
    href: "/capabilities/general-contracting",
  },
  {
    number: "02",
    title: "Civil & Structural",
    description:
      "Civil infrastructure, concrete and structural works.",
    href: "/capabilities/civil-structural-works",
  },
  {
    number: "03",
    title: "Mechanical & Electrical",
    description:
      "Mechanical, electrical and plumbing installations.",
    href: "/capabilities/mep-engineering",
  },
  {
    number: "04",
    title: "Interior & Fit-Out",
    description:
      "Interior construction, finishing and facility improvements.",
    href: "/capabilities/interior-fit-out",
  },
  {
    number: "05",
    title: "Renovation & Brownfield",
    description:
      "Facility modification and upgrade works.",
    href: "/capabilities/renovation-modification",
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
      <section className="relative border-b border-slate-200">
        <div className="container-bbm pb-16 pt-24 sm:pb-20 sm:pt-32 lg:pt-36">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-emerald-600" />
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700">
                  Industries We Serve
                </p>
              </div>

              <h1 className="mt-8 max-w-4xl text-[clamp(3.2rem,7vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.065em] text-[#101C2B]">
                Building Across
                <span className="mt-2 block text-slate-400">
                  Industries.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
                Engineering and construction solutions
                for industrial, manufacturing, logistics
                and commercial environments.
              </p>
            </div>

            <div className="relative border-l-2 border-emerald-600 pl-6 lg:col-span-4 lg:pb-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Our Focus
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                PT Bhaskara Buana Mulya delivers
                construction and engineering services
                through coordinated project execution,
                technical understanding and disciplined
                site management.
              </p>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.18em] text-[#101C2B]">
                Bekasi, Indonesia
              </p>
            </div>

          </div>

          {/* HERO IMAGE */}
          <div className="group relative mt-14 aspect-[16/8] overflow-hidden bg-slate-200 sm:mt-20">
            <Image
              src="/projects/factory-bekasi/overview-knt21.jpg"
              alt="Industrial construction project by PT Bhaskara Buana Mulya"
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/85 via-[#101C2B]/10 to-transparent" />
            <div className="absolute inset-0 bg-[#101C2B]/5 transition-colors duration-700 group-hover:bg-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/75 sm:text-xs">
                  Engineering & Construction
                </p>
              </div>

              <p className="mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Supporting Industrial Development
              </p>
            </div>

            <div className="absolute right-5 top-5 hidden border border-white/30 bg-[#101C2B]/35 px-4 py-3 backdrop-blur-md sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                PT Bhaskara Buana Mulya
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.17em] text-slate-500">
              Industrial Project Documentation
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.17em] text-slate-400">
              Engineering / Construction / Execution
            </p>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Our Industry Expertise
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#101C2B] sm:text-4xl lg:text-[2.7rem]">
              Understanding the Environment We Build For.
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-9 text-slate-700 sm:text-xl sm:leading-10">
              Every industry operates with different
              technical requirements, operational
              priorities and facility characteristics.
              Successful project delivery begins with
              understanding these differences.
            </p>

            <p className="mt-7 text-sm leading-8 text-slate-600">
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
        className="scroll-mt-24 border-y border-slate-200 bg-[#F5F7F8]"
      >
        <div className="container-bbm py-20 sm:py-28 lg:py-32">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
                Sectors & Applications
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
                Industries We Work Across.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-8 text-slate-600">
              Our capabilities support a range of
              construction and engineering requirements
              across different facility environments.
            </p>
          </div>

          <div className="mt-16 space-y-20 sm:mt-24 sm:space-y-28 lg:space-y-32">

            {industries.map((industry, index) => (
              <article
                key={industry.number}
                id={industry.anchor}
                className="grid scroll-mt-28 gap-9 lg:grid-cols-12 lg:items-center lg:gap-14"
              >

                {/* IMAGE */}
                <div
                  className={`group relative aspect-[5/4] overflow-hidden bg-slate-200 lg:col-span-7 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={industry.image}
                    alt={industry.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.045]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="absolute left-5 top-5 border border-white/60 bg-white/95 px-4 py-3 backdrop-blur-sm sm:left-7 sm:top-7">
                    <span className="text-[10px] font-bold tracking-[0.18em] text-[#101C2B]">
                      SECTOR {industry.number}
                    </span>
                  </div>

                  <span className="absolute bottom-5 right-6 text-5xl font-semibold tracking-[-0.07em] text-white/75 sm:bottom-7 sm:right-8 sm:text-6xl">
                    {industry.number}
                  </span>
                </div>

                {/* CONTENT */}
                <div
                  className={`lg:col-span-5 ${
                    index % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700 sm:text-[11px]">
                    {industry.subtitle}
                  </p>

                  <h3 className="mt-5 text-3xl font-semibold leading-[1.1] tracking-[-0.045em] text-[#101C2B] sm:text-4xl lg:text-[2.6rem]">
                    {industry.title}
                  </h3>

                  <div className="mt-6 h-1 w-12 bg-emerald-600" />

                  <p className="mt-7 text-sm leading-8 text-slate-600">
                    {industry.description}
                  </p>

                  <div className="mt-9 border-t border-slate-300 pt-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Typical Project Scope
                    </p>

                    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                      {industry.scope.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                        >
                          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-emerald-600" />
                          <span>{item}</span>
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
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Integrated Capabilities
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-[-0.05em] text-[#101C2B] sm:text-5xl">
              One Coordinated Approach.
              <span className="mt-2 block text-slate-400">
                Multiple Disciplines.
              </span>
            </h2>

            <div className="mt-8 h-1 w-14 bg-emerald-600" />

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
              className="group mt-9 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              Explore Our Capabilities
              <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {capabilities.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group grid grid-cols-[42px_1fr] gap-4 border-t border-slate-200 py-7 transition-all duration-300 hover:border-emerald-600 sm:grid-cols-[52px_1fr]"
              >
                <span className="pt-1 text-xs font-bold tracking-wider text-emerald-700">
                  {item.number}
                </span>

                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold tracking-tight text-[#101C2B] transition-colors duration-300 group-hover:text-emerald-700 sm:text-xl">
                      {item.title}
                    </h3>

                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-xl text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-emerald-700"
                    >
                      →
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-slate-500 transition-colors group-hover:text-slate-700">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
            <div className="border-t border-slate-200" />
          </div>

        </div>
      </section>

      {/* EXECUTION */}
      <section className="relative overflow-hidden bg-[#101C2B] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-[22rem] w-[22rem] rounded-full border border-white/[0.06]" />

        <div className="container-bbm relative py-20 sm:py-28 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-400">
                Project Delivery
              </p>

              <h2 className="mt-6 text-3xl font-semibold leading-[1.1] tracking-[-0.045em] sm:text-5xl">
                From Engineering
                <span className="mt-2 block text-slate-400">
                  to Execution.
                </span>
              </h2>

              <div className="mt-8 h-1 w-14 bg-emerald-500" />

              <p className="mt-7 text-sm leading-8 text-slate-300">
                A coordinated execution approach
                designed around project requirements,
                technical specifications and
                operational considerations.
              </p>

              <div className="group relative mt-10 aspect-[5/4] overflow-hidden bg-slate-800">
                <Image
                  src="/projects/factory-bekasi/industrial-3.jpg"
                  alt="Industrial construction execution"
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent" />
                <div className="absolute bottom-5 left-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                    Project Execution
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              {delivery.map((item) => (
                <div
                  key={item.number}
                  className="group grid grid-cols-[48px_1fr] gap-4 border-t border-white/15 py-8 transition-colors duration-300 hover:border-emerald-400/70 sm:grid-cols-[58px_1fr]"
                >
                  <span className="pt-1 text-sm font-bold tracking-wider text-emerald-400">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-emerald-300 sm:text-2xl">
                      {item.title}
                    </h3>

                    <p className="mt-4 max-w-xl text-sm leading-8 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="border-t border-white/15" />
            </div>

          </div>
        </div>
      </section>

      {/* PROJECT DOCUMENTATION */}
      <section className="container-bbm py-20 sm:py-28 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-700">
              Project Experience
            </p>

            <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#101C2B] sm:text-5xl">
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
              className="group mt-6 inline-flex items-center border-b border-[#101C2B] pb-3 text-sm font-semibold text-[#101C2B] transition-colors hover:border-emerald-600 hover:text-emerald-700"
            >
              View Selected Projects
              <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          <div className="group relative aspect-[5/3] overflow-hidden bg-slate-200">
            <Image
              src="/projects/electrical-1.jpg"
              alt="Electrical engineering project documentation"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.045]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
            <p className="absolute bottom-5 left-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Electrical Engineering
            </p>
          </div>

          <div className="group relative aspect-[5/3] overflow-hidden bg-slate-200">
            <Image
              src="/projects/factory-bekasi/industrial-2.jpg"
              alt="Industrial structural construction documentation"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.045]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/50 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
            <p className="absolute bottom-5 left-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Industrial Construction
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs leading-6 text-slate-500">
          Project references and documentation are presented
          subject to applicable confidentiality obligations
          and client permissions.
        </p>
      </section>

      {/* CLOSING CTA */}
      <section className="relative isolate overflow-hidden border-t border-white/10 bg-[#0B1724] text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

        <div className="container-bbm relative py-20 sm:py-28 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-emerald-400" />
                <p className="text-[11px] font-bold uppercase tracking-[0.23em] text-emerald-400">
                  Start a Conversation
                </p>
              </div>

              <h2 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                Let&apos;s Discuss Your Next Project.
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
                className="group inline-flex min-h-14 w-full items-center justify-center bg-emerald-600 px-8 py-5 text-sm font-semibold text-white transition-all duration-300 hover:bg-emerald-500 hover:shadow-[0_12px_35px_rgba(31,122,95,0.2)] sm:w-auto"
              >
                Discuss Your Project
                <span className="ml-6 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>

          </div>

          <div className="mt-20 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 sm:flex-row sm:items-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              PT Bhaskara Buana Mulya
              <span className="mx-3 text-emerald-400">/</span>
              Engineering & Construction
            </p>

            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
              Bekasi, Indonesia
            </p>
          </div>
        </div>
      </section>

    </main>
  );
}
