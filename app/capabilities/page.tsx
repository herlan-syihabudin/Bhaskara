import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Construction & Engineering Capabilities | PT Bhaskara Buana Mulya",
  description:
    "Explore the construction, engineering, civil structural, MEP, renovation, and general contracting capabilities of PT Bhaskara Buana Mulya.",
  alternates: {
    canonical: "/capabilities",
  },
};

const capabilities = [
  {
    number: "01",
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    subtitle: "Civil Engineering & Construction",
    desc: "Pekerjaan konstruksi sipil dan struktur yang mencakup pondasi, pekerjaan beton, struktur baja, serta infrastruktur pendukung untuk fasilitas industri dan komersial.",
    image: "/projects/factory-bekasi/industrial-2.jpg",
  },
  {
    number: "02",
    slug: "mep-engineering",
    title: "MEP Engineering",
    subtitle: "Mechanical, Electrical & Plumbing",
    desc: "Pekerjaan mekanikal, elektrikal, dan plumbing untuk mendukung kebutuhan utilitas, instalasi teknis, serta operasional bangunan dan fasilitas industri.",
    image: "/projects/electrical-1.jpg",
  },
  {
    number: "03",
    slug: "interior-fit-out",
    title: "Interior Fit-Out",
    subtitle: "Interior & Facility Improvement",
    desc: "Pekerjaan interior, penyesuaian ruang, finishing, dan koordinasi instalasi pendukung untuk kebutuhan fasilitas perkantoran, komersial, maupun industri.",
    image: "/projects/factory-bekasi/office-1.jpg",
  },
  {
    number: "04",
    slug: "renovation-modification",
    title: "Renovation & Brownfield Works",
    subtitle: "Modification & Facility Upgrade",
    desc: "Pekerjaan renovasi, modifikasi, perluasan, dan peningkatan fasilitas eksisting dengan mempertimbangkan kondisi lapangan serta aktivitas operasional yang berlangsung.",
    image: "/projects/factory-bekasi/industrial-3.jpg",
  },
];

const deliveryStages = [
  {
    number: "01",
    title: "Assessment",
    desc: "Memahami kebutuhan, lingkup pekerjaan, kondisi lapangan, dan target proyek.",
  },
  {
    number: "02",
    title: "Planning",
    desc: "Koordinasi teknis, perencanaan metode kerja, jadwal, dan kebutuhan sumber daya.",
  },
  {
    number: "03",
    title: "Procurement",
    desc: "Pengadaan material, koordinasi vendor, dan pengelolaan kebutuhan proyek.",
  },
  {
    number: "04",
    title: "Execution",
    desc: "Pelaksanaan konstruksi dengan koordinasi pekerjaan dan pengawasan lapangan.",
  },
  {
    number: "05",
    title: "Handover",
    desc: "Pemeriksaan pekerjaan, penyelesaian kekurangan, dan serah terima sesuai kontrak.",
  },
];

export default function CapabilitiesPage() {
  return (
    <main className="bg-white">

      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0">
          <Image
            src="/projects/factory-bekasi/overview-knt21.jpg"
            alt="Industrial construction project"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        </div>

        <div className="container-bbm relative z-10 py-28 md:py-36">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Capabilities / Kapabilitas
              </span>
            </div>

            <h1 className="mt-8 text-4xl font-semibold leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
              Construction &
              <span className="block text-emerald-400">
                Engineering
              </span>
              Capabilities
            </h1>

            <p className="mt-8 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
              Integrated construction and engineering solutions
              supporting industrial and commercial development
              through coordinated project execution.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">
              PT Bhaskara Buana Mulya mendukung pelaksanaan proyek
              melalui koordinasi berbagai disiplin pekerjaan
              konstruksi, engineering, pengadaan, dan pengelolaan
              pelaksanaan proyek sesuai lingkup kebutuhan klien.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/contact"
                className="inline-flex items-center gap-4 bg-emerald-600 px-7 py-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Discuss Your Project
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                href="#our-capabilities"
                className="text-sm font-medium text-white transition hover:text-emerald-300"
              >
                Explore Capabilities ↓
              </Link>
            </div>
          </div>

          <div className="mt-20 grid max-w-3xl grid-cols-2 gap-8 border-t border-white/20 pt-7 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Core Expertise
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Construction
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Project Focus
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Industrial & Commercial
              </p>
            </div>
            <div className="col-span-2 md:col-span-1">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                Delivery Approach
              </p>
              <p className="mt-2 text-sm font-medium text-white">
                Integrated Coordination
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-bbm py-24 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              What We Do
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              Delivering Construction
              <span className="block text-slate-400">
                with Technical Coordination.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-lg leading-8 text-slate-700">
              PT Bhaskara Buana Mulya merupakan perusahaan
              General Contractor yang mendukung kebutuhan
              konstruksi dan pengembangan fasilitas industri
              maupun komersial.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Dengan pendekatan sebagai Main Contractor, BBM
              mengintegrasikan koordinasi engineering, pengadaan
              sumber daya, pengelolaan subcontractor, serta
              pelaksanaan pekerjaan di lapangan. Model pelaksanaan
              disesuaikan dengan lingkup, kompleksitas, dan
              kebutuhan masing-masing proyek.
            </p>
          </div>
        </div>
      </section>

      {/* GENERAL CONTRACTING FEATURE */}
      <section id="our-capabilities" className="bg-slate-50 py-24 md:py-28">
        <div className="container-bbm">
          <div className="mb-14 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Our Capabilities
            </span>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Core Construction Services
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Berbagai disiplin pekerjaan yang dapat dikoordinasikan
              untuk mendukung kebutuhan proyek konstruksi dan
              pengembangan fasilitas.
            </p>
          </div>

          {/* FEATURED SERVICE */}
          <div className="grid overflow-hidden bg-slate-900 text-white lg:grid-cols-2">
            <div className="relative min-h-[340px] lg:min-h-[520px]">
              <Image
                src="/projects/factory-bekasi/overview-knt21.jpg"
                alt="General contracting and industrial construction"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
              <div className="absolute left-8 top-8 text-sm font-medium tracking-[0.16em] text-white/80">
                CORE CAPABILITY / 01
              </div>
            </div>

            <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Main Contractor
              </span>

              <h3 className="mt-6 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                General
                <span className="block">Contracting</span>
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Integrated Project Management & Construction
              </p>

              <p className="mt-7 text-sm leading-8 text-slate-300">
                Pengelolaan dan pelaksanaan proyek secara
                terintegrasi, mulai dari koordinasi perencanaan,
                engineering, pengadaan, pengelolaan subcontractor,
                hingga pengawasan dan penyelesaian pekerjaan.
              </p>

              <div className="mt-9 border-t border-white/15 pt-7">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                  Project Coordination
                </p>

                <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm text-slate-200">
                  <p>Engineering Coordination</p>
                  <p>Procurement Management</p>
                  <p>Subcontractor Management</p>
                  <p>Construction Execution</p>
                  <p>Quality Supervision</p>
                  <p>Project Handover</p>
                </div>
              </div>

              <Link
                href="/contact"
                className="mt-10 inline-flex w-fit items-center gap-3 border-b border-emerald-400 pb-2 text-sm font-medium text-white transition hover:text-emerald-300"
              >
                Discuss Your Project
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          {/* SUPPORTING CAPABILITIES */}
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {capabilities.map((cap) => (
              <article
                key={cap.slug}
                className="group grid overflow-hidden border border-slate-300 bg-white transition duration-300 hover:border-emerald-600 hover:shadow-lg sm:grid-cols-[42%_58%]"
              >
                <div className="relative min-h-[230px] overflow-hidden">
                  <Image
                    src={cap.image}
                    alt={cap.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-col p-7 md:p-8">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.16em] text-emerald-600">
                      {cap.number}
                    </span>
                    <span className="text-xl text-slate-400 transition group-hover:text-emerald-600">
                      ↗
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold leading-snug text-slate-900">
                    {cap.title}
                  </h3>

                  <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                    {cap.subtitle}
                  </p>

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    {cap.desc}
                  </p>

                  <div className="mt-auto pt-7">
                    <Link
                      href={`/capabilities/${cap.slug}`}
                      className="inline-flex items-center gap-3 border-b border-slate-900 pb-1 text-xs font-semibold text-slate-900 transition hover:border-emerald-600 hover:text-emerald-600"
                    >
                      Explore Service
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECT DELIVERY */}
      <section className="bg-slate-950 py-24 text-white md:py-32">
        <div className="container-bbm">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Project Delivery
              </span>

              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                A Coordinated Approach
                <span className="block text-slate-400">
                  to Project Execution.
                </span>
              </h2>

              <p className="mt-7 text-sm leading-8 text-slate-300">
                Setiap proyek memiliki karakteristik dan
                tantangan yang berbeda. Karena itu, pendekatan
                pelaksanaan disesuaikan dengan lingkup pekerjaan,
                kondisi lapangan, kompleksitas teknis, serta
                kebutuhan klien.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="border-t border-white/20">
                {deliveryStages.map((stage) => (
                  <div
                    key={stage.number}
                    className="grid gap-4 border-b border-white/20 py-7 sm:grid-cols-[70px_1fr]"
                  >
                    <span className="text-sm font-semibold tracking-wider text-emerald-400">
                      {stage.number}
                    </span>

                    <div>
                      <h3 className="text-lg font-semibold">
                        {stage.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-7 text-slate-400">
                        {stage.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-20 border-t border-white/20 pt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
              Project Delivery Models
            </p>

            <div className="mt-7 grid gap-8 md:grid-cols-3">
              <div>
                <h3 className="font-semibold">General Contracting</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Pelaksanaan pekerjaan konstruksi berdasarkan
                  lingkup dan persyaratan kontrak.
                </p>
              </div>

              <div>
                <h3 className="font-semibold">Greenfield & Brownfield</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Dukungan pekerjaan pembangunan baru maupun
                  modifikasi fasilitas eksisting.
                </p>
              </div>

              <div>
                <h3 className="font-semibold">Design & Build</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Dapat dipertimbangkan untuk lingkup pekerjaan
                  tertentu berdasarkan kesiapan desain dan
                  kesepakatan kontrak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INDUSTRY FOCUS */}
      <section className="container-bbm py-24 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Industry Focus
            </span>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              Supporting Industrial
              <span className="block text-slate-400">
                & Commercial Facilities.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm leading-8 text-slate-600">
              Kapabilitas BBM diarahkan untuk mendukung kebutuhan
              konstruksi, pengembangan, renovasi, dan peningkatan
              fasilitas pada berbagai sektor industri dan komersial.
            </p>

            <div className="mt-9 grid grid-cols-1 gap-0 border-t border-slate-300 sm:grid-cols-2">
              {[
                "Manufacturing & Industrial Facilities",
                "Warehouse & Logistics Facilities",
                "Commercial Buildings & Offices",
                "Facility Renovation & Infrastructure",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-4 border-b border-slate-300 py-6"
                >
                  <span className="text-xs font-semibold text-emerald-600">
                    0{index + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-800">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-7 text-xs leading-6 text-slate-500">
              Berbasis di Bekasi, BBM mendukung pelaksanaan proyek
              di wilayah Jabodetabek dan wilayah lainnya sesuai
              kebutuhan serta lingkup pekerjaan.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-50">
        <div className="container-bbm py-20 md:py-24">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Start a Conversation
              </span>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-5xl">
                Have a Project
                <span className="block text-slate-500">
                  in Mind?
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-600">
                Diskusikan kebutuhan konstruksi, engineering,
                atau peningkatan fasilitas bersama tim PT
                Bhaskara Buana Mulya.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex w-fit shrink-0 items-center gap-5 bg-slate-900 px-8 py-5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              Consult Your Project
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
